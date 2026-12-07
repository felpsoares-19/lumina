import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import {
  getStorageMode,
  getPostgresPool,
  findUserByEmail,
  insertUser,
  generateUserId,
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

export function sanitizeUser(user) {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
  };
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

function validateCredentials({ nome, email, senha }) {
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
  return errors;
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

    const safeUser = sanitizeUser(user);
    return res.json({ token: signAuthToken(safeUser), user: safeUser });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao autenticar.', details: err.message });
  }
}

export async function handleRegister(req, res, store) {
  const { nome, email, senha, role } = req.body || {};

  const errors = validateCredentials({ nome, email, senha });
  const normalizedRole = role === undefined || role === '' ? 'tesoureira' : role;
  if (!ROLES.includes(normalizedRole)) {
    errors.role = 'Perfil inválido. Escolha "tesoureira" ou "fechamento".';
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Dados de cadastro inválidos.', errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await findUserByEmail(store, normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Já existe uma conta com este e-mail.' });
    }

    const user = {
      id: generateUserId(store),
      nome: nome.trim(),
      email: normalizedEmail,
      role: normalizedRole,
      passwordHash: bcrypt.hashSync(senha, 10),
    };

    await insertUser(store, user);

    const safeUser = sanitizeUser(user);
    return res.status(201).json({ token: signAuthToken(safeUser), user: safeUser });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Erro interno ao criar a conta.', details: err.message });
  }
}

export function handleMe(req, res) {
  return res.json({ user: req.user });
}
