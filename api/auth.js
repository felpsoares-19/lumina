import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import {
  getStorageMode,
  findUserByEmail,
  insertUser,
  generateUserId,
  createChurchRecord,
  findChurchByCode,
  getChurchById,
  insertMembership,
  findMembershipsByUser,
  listChurchMemberships,
  findUserById,
} from './store.js';

const ROLES = ['tesoureira', 'fechamento'];

let runtimeDevSecret = null;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET é obrigatório quando NODE_ENV=production.');
  }
  if (!runtimeDevSecret) {
    runtimeDevSecret = crypto.randomBytes(32).toString('hex');
  }
  return runtimeDevSecret;
}

export function sanitizeUser(user) {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
    churchId: user.churchId || null,
    churchNome: user.churchNome || null,
  };
}

function signAuthToken(user) {
  try {
    return jwt.sign(sanitizeUser(user), getJwtSecret(), {
      subject: user.id,
      expiresIn: '8h',
    });
  } catch (err) {
    const wrapped = new Error(
      'Servidor mal configurado: defina a variável de ambiente JWT_SECRET.'
    );
    wrapped.statusCode = 503;
    wrapped.cause = err;
    throw wrapped;
  }
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret() || '');
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    return res.status(401).json({ error: 'Token de autenticação ausente.' });
  }
  try {
    const decoded = verifyAuthToken(match[1]);
    req.user = {
      id: decoded.id,
      nome: decoded.nome,
      email: decoded.email,
      role: decoded.role,
      churchId: decoded.churchId || null,
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Acesso negado para o perfil "${req.user.role}".`,
      });
    }
    return next();
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAccountInput({ nome, email, senha, role }) {
  const errors = {};
  if (typeof nome !== 'string' || nome.trim().length < 2) {
    errors.nome = 'Informe seu nome completo.';
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Informe um e-mail válido.';
  }
  if (typeof senha !== 'string' || senha.length < 8) {
    errors.senha = 'A senha deve ter pelo menos 8 caracteres.';
  }
  if (role !== undefined && role !== '' && !ROLES.includes(role)) {
    errors.role = 'Perfil inválido. Escolha "tesoureira" ou "fechamento".';
  }
  return errors;
}

// Resolve a igreja ativa do usuário (primeira membership) e emite a sessão
async function issueSession(store, user) {
  const memberships = await findMembershipsByUser(store, user.id);
  const membership = memberships[0] || null;
  let churchNome = null;
  if (membership) {
    const church = await getChurchById(store, membership.churchId);
    churchNome = church?.nome || null;
  }
  const sessionUser = {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: membership?.role || user.defaultRole || 'tesoureira',
    churchId: membership?.churchId || null,
    churchNome,
  };
  return { token: signAuthToken(sessionUser), user: sanitizeUser(sessionUser) };
}

export async function handleLogin(req, res, store) {
  const { email, senha } = req.body || {};
  if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' });
  }

  try {
    const user = await findUserByEmail(store, email.trim());
    if (!user || !bcrypt.compareSync(senha, user.passwordHash)) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }
    return res.json(await issueSession(store, user));
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao autenticar.', details: err.message });
  }
}

export async function handleRegister(req, res, store) {
  const { nome, email, senha, role } = req.body || {};

  const errors = validateAccountInput({ nome, email, senha, role });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Dados de cadastro inválidos.', errors });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const defaultRole = role || 'tesoureira';

  try {
    const existing = await findUserByEmail(store, normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Já existe uma conta com este e-mail.' });
    }

    const user = {
      id: generateUserId(store),
      nome: nome.trim(),
      email: normalizedEmail,
      defaultRole,
      passwordHash: bcrypt.hashSync(senha, 10),
    };

    await insertUser(store, user);
    // Sem membership: o usuário cria ou entra no espaço da igreja depois,
    // na tela de configuração inicial.
    return res.status(201).json(await issueSession(store, user));
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao criar a conta.', details: err.message });
  }
}

export async function handleChurchCreate(req, res, store) {
  const { nome } = req.body || {};
  if (typeof nome !== 'string' || nome.trim().length < 2) {
    return res.status(400).json({ error: 'Informe o nome da igreja.' });
  }

  try {
    const memberships = await findMembershipsByUser(store, req.user.id);
    if (memberships.length > 0) {
      return res.status(409).json({
        error: 'Você já participa de um espaço de igreja.',
        code: 'ALREADY_IN_CHURCH',
      });
    }

    const church = await createChurchRecord(store, nome);
    await insertMembership(store, req.user.id, church.id, req.user.role);
    return res.status(201).json(await issueSession(store, { ...req.user, defaultRole: req.user.role }));
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao criar o espaço da igreja.', details: err.message });
  }
}

export async function handleChurchJoin(req, res, store) {
  const { code } = req.body || {};
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'Informe o código de acesso do espaço da igreja.' });
  }

  try {
    const memberships = await findMembershipsByUser(store, req.user.id);
    if (memberships.length > 0) {
      return res.status(409).json({
        error: 'Você já participa de um espaço de igreja.',
        code: 'ALREADY_IN_CHURCH',
      });
    }

    const church = await findChurchByCode(store, code);
    if (!church) {
      return res.status(404).json({ error: 'Código de acesso não encontrado.' });
    }

    await insertMembership(store, req.user.id, church.id, req.user.role);
    return res.json(await issueSession(store, { ...req.user, defaultRole: req.user.role }));
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao entrar no espaço da igreja.', details: err.message });
  }
}

export async function handleChurchInfo(req, res, store) {
  if (!req.user.churchId) {
    return res.status(409).json({ error: 'Você não está vinculado a um espaço de igreja.', code: 'NO_CHURCH' });
  }
  const church = await getChurchById(store, req.user.churchId);
  if (!church) {
    return res.status(404).json({ error: 'Espaço de igreja não encontrado.' });
  }
  // Resolve quem é a tesouraria cadastrada nesse espaço (para relatórios).
  const memberships = await listChurchMemberships(store, church.id);
  const treasurerIds = memberships
    .filter((m) => m.role === 'tesoureira')
    .map((m) => m.userId);
  const treasurers = [];
  for (const userId of treasurerIds) {
    const treasurer = await findUserById(store, userId);
    if (treasurer) treasurers.push({ nome: treasurer.nome });
  }
  return res.json({ church, role: req.user.role, treasurers });
}

export function handleMe(req, res) {
  return res.json({ user: req.user });
}
