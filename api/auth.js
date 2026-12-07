import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getStorageMode } from './store.js';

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

const DEMO_USERS = [
  {
    id: 'u-tesoureira',
    nome: 'Maria Clara',
    email: 'tesoureira@lumina.local',
    role: 'tesoureira',
    passwordHash: bcrypt.hashSync(
      process.env.LUMINA_TESOUREIRA_PASSWORD || 'Lumina@2026',
      8
    ),
  },
  {
    id: 'u-fechamento',
    nome: 'Lucas Andrade',
    email: 'fechamento@lumina.local',
    role: 'fechamento',
    passwordHash: bcrypt.hashSync(
      process.env.LUMINA_FECHAMENTO_PASSWORD || 'Lumina@2026',
      8
    ),
  },
];

export function sanitizeUser(user) {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
  };
}

export function signAuthToken(user) {
  const payload = sanitizeUser(user);
  return jwt.sign(payload, getJwtSecret(), {
    subject: user.id,
    expiresIn: '8h',
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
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

export function handleLogin(req, res) {
  const { email, senha } = req.body || {};
  if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || !bcrypt.compareSync(senha, user.passwordHash)) {
    return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
  }

  const safeUser = sanitizeUser(user);
  const token = signAuthToken(safeUser);
  return res.json({ token, user: safeUser });
}

export function handleDemoLogin(req, res) {
  if (getStorageMode() !== 'memory') {
    return res.status(403).json({
      error: 'Login de demonstração disponível apenas em modo sintético.',
    });
  }

  const { role } = req.body || {};
  if (role !== 'tesoureira' && role !== 'fechamento') {
    return res.status(400).json({
      error: 'Perfil inválido. Informe "tesoureira" ou "fechamento".',
    });
  }

  const user = DEMO_USERS.find((u) => u.role === role);
  const safeUser = sanitizeUser(user);
  const token = signAuthToken(safeUser);
  return res.json({ token, user: safeUser });
}

export function handleMe(req, res) {
  return res.json({ user: req.user });
}
