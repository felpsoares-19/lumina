import crypto from 'node:crypto';
import pg from 'pg';

export function getStorageMode() {
  return process.env.LUMINA_STORAGE === 'postgres' ? 'postgres' : 'memory';
}

export function getPostgresPool() {
  if (getStorageMode() !== 'postgres') {
    return null;
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'LUMINA_STORAGE=postgres exige process.env.DATABASE_URL configurada.'
    );
  }
  return new pg.Pool({
    connectionString,
    ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
  });
}

function createInitialMembers() {
  return [
    { id: 'm1', nome: 'Ana Paula Ferreira', telefone: '(11) 98421-3309', ativo: true, desde: '2023-03-10', obs: 'Membro dizimista regular' },
    { id: 'm2', nome: 'Carlos Eduardo Lima', telefone: '(11) 99104-7721', ativo: true, desde: '2021-08-15', obs: 'Diácono — grupo de recepção' },
    { id: 'm3', nome: 'Beatriz Santos Oliveira', telefone: '(11) 97632-1180', ativo: true, desde: '2022-01-20', obs: 'Apoio ao departamento missionário' },
    { id: 'm4', nome: 'Marcos Vinícius Almeida', telefone: '(11) 98219-4452', ativo: true, desde: '2024-02-04', obs: '' },
    { id: 'm5', nome: 'Helena Ribeiro Costa', telefone: '(11) 99450-8812', ativo: true, desde: '2020-11-12', obs: 'Prefere comprovante por WhatsApp' },
    { id: 'm6', nome: 'João Pedro Nogueira', telefone: '(11) 97128-6044', ativo: true, desde: '2024-06-18', obs: '' },
    { id: 'm7', nome: 'Mariana Souza Martins', telefone: '(11) 98874-2231', ativo: true, desde: '2023-09-01', obs: 'Ministério infantil' },
    { id: 'm8', nome: 'Rafael Augusto Mendes', telefone: '(11) 99611-5093', ativo: false, desde: '2022-05-07', obs: 'Transferido para congregação vizinha' },
  ];
}

function createInitialTransactions() {
  return [
    // Dezembro 2026 — Receitas: R$ 8.450,00 | Despesas: R$ 2.180,00 | Saldo: R$ 6.270,00
    // Pendentes de transferência: t9 (R$ 680,00) + t10 (R$ 852,00) = R$ 1.532,00
    { id: 't1', data: '2026-12-05', tipo: 'receita', coletivo: false, membroId: 'm1', descricao: 'Dízimo mensal — Ana Paula Ferreira', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 1250.00, recebido: true, transferido: true, comprovanteId: 'c1', observacoes: 'PIX recebido às 09:14 no Banco do Brasil.' },
    { id: 't2', data: '2026-12-05', tipo: 'receita', coletivo: true, membroId: null, descricao: 'Ofertório do Culto de Quinta-feira', categoria: 'Oferta', formaPagamento: 'Dinheiro', valor: 1480.00, recebido: true, transferido: true, comprovanteId: 'c2', observacoes: 'Contagem conferida por duas pessoas após o culto.' },
    { id: 't3', data: '2026-12-04', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Conta de Energia Elétrica — CPFL', categoria: 'Despesas Gerais', formaPagamento: 'Boleto', valor: 640.00, recebido: true, transferido: true, comprovanteId: 'c3', observacoes: 'Vencimento 05/12/2026, pago via internet banking.' },
    { id: 't4', data: '2026-12-04', tipo: 'receita', coletivo: false, membroId: 'm2', descricao: 'Dízimo — Carlos Eduardo Lima', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 950.00, recebido: true, transferido: true, comprovanteId: 'c4', observacoes: '' },
    { id: 't5', data: '2026-12-03', tipo: 'receita', coletivo: false, membroId: 'm3', descricao: 'Doação Especial — Campanha de Missões', categoria: 'Doação Especial', formaPagamento: 'PIX', valor: 1500.00, recebido: true, transferido: true, comprovanteId: 'c5', observacoes: 'Destinada ao projeto missionário regional.' },
    { id: 't6', data: '2026-12-03', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Material de Limpeza e Descartáveis', categoria: 'Despesas Gerais', formaPagamento: 'PIX', valor: 320.00, recebido: true, transferido: true, comprovanteId: null, observacoes: 'Nota fiscal guardada na pasta física.' },
    { id: 't7', data: '2026-12-02', tipo: 'receita', coletivo: false, membroId: 'm4', descricao: 'Dízimo — Marcos Vinícius Almeida', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 820.00, recebido: true, transferido: true, comprovanteId: 'c6', observacoes: '' },
    { id: 't8', data: '2026-12-02', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Conta de Água e Saneamento', categoria: 'Despesas Gerais', formaPagamento: 'Boleto', valor: 280.00, recebido: true, transferido: true, comprovanteId: 'c7', observacoes: '' },
    { id: 't9', data: '2026-12-01', tipo: 'receita', coletivo: true, membroId: null, descricao: 'Ofertório da Escola Bíblica Dominical', categoria: 'Oferta', formaPagamento: 'Dinheiro', valor: 680.00, recebido: true, transferido: false, comprovanteId: null, observacoes: 'Aguardando lançamento no PROMESSA MAIS.' },
    { id: 't10', data: '2026-12-01', tipo: 'receita', coletivo: false, membroId: 'm5', descricao: 'Dízimo — Helena Ribeiro Costa', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 852.00, recebido: true, transferido: false, comprovanteId: 'c8', observacoes: 'Comprovante enviado no grupo da tesouraria.' },
    { id: 't11', data: '2026-12-01', tipo: 'receita', coletivo: false, membroId: 'm6', descricao: 'Oferta de Gratidão — João Pedro Nogueira', categoria: 'Oferta', formaPagamento: 'Dinheiro', valor: 918.00, recebido: true, transferido: true, comprovanteId: null, observacoes: 'Envelope identificado entregue no domingo.' },
    { id: 't12', data: '2026-12-01', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Manutenção Preventiva do Sistema de Som', categoria: 'Despesas Gerais', formaPagamento: 'PIX', valor: 590.00, recebido: true, transferido: true, comprovanteId: 'c9', observacoes: 'Troca de cabos e revisão da mesa.' },
    { id: 't13', data: '2026-12-01', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Insumos da Santa Ceia (Pão e Suco)', categoria: 'Despesas Gerais', formaPagamento: 'Dinheiro', valor: 350.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },

    // Novembro 2026 — Receitas: R$ 7.520,00 | Despesas: R$ 2.290,00 | Saldo: R$ 5.230,00
    { id: 't14', data: '2026-11-28', tipo: 'receita', coletivo: false, membroId: 'm1', descricao: 'Dízimo — Ana Paula Ferreira', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 1200.00, recebido: true, transferido: true, comprovanteId: 'c10', observacoes: '' },
    { id: 't15', data: '2026-11-24', tipo: 'receita', coletivo: true, membroId: null, descricao: 'Ofertório dos Cultos — 4º Domingo', categoria: 'Oferta', formaPagamento: 'Dinheiro', valor: 1850.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't16', data: '2026-11-18', tipo: 'receita', coletivo: false, membroId: 'm2', descricao: 'Dízimo — Carlos Eduardo Lima', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 950.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't17', data: '2026-11-15', tipo: 'receita', coletivo: false, membroId: 'm3', descricao: 'Doação Especial — Reforma do Salão', categoria: 'Doação Especial', formaPagamento: 'PIX', valor: 2000.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't18', data: '2026-11-10', tipo: 'receita', coletivo: false, membroId: 'm7', descricao: 'Dízimo — Mariana Souza Martins', categoria: 'Dízimo', formaPagamento: 'PIX', valor: 1520.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't19', data: '2026-11-20', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Energia Elétrica e Internet', categoria: 'Despesas Gerais', formaPagamento: 'Boleto', valor: 920.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't20', data: '2026-11-12', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Materiais da Escola Bíblica', categoria: 'Despesas Gerais', formaPagamento: 'PIX', valor: 680.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
    { id: 't21', data: '2026-11-05', tipo: 'despesa', coletivo: true, membroId: null, descricao: 'Serviços de Limpeza Mensal', categoria: 'Despesas Gerais', formaPagamento: 'Dinheiro', valor: 690.00, recebido: true, transferido: true, comprovanteId: null, observacoes: '' },
  ];
}

function createInitialReceipts() {
  return [
    { id: 'c1', nome: 'comprovante_pix_ana_paula_dez.pdf', data: '2026-12-05', tipoArquivo: 'PDF', tamanho: '184 KB', lancamentoId: 't1', contentBase64: null },
    { id: 'c2', nome: 'ata_conferencia_ofertorio_05dez.jpg', data: '2026-12-05', tipoArquivo: 'Imagem', tamanho: '642 KB', lancamentoId: 't2', contentBase64: null },
    { id: 'c3', nome: 'boleto_pago_cpfl_dez2026.pdf', data: '2026-12-04', tipoArquivo: 'PDF', tamanho: '310 KB', lancamentoId: 't3', contentBase64: null },
    { id: 'c4', nome: 'pix_carlos_eduardo_04dez.png', data: '2026-12-04', tipoArquivo: 'Imagem', tamanho: '215 KB', lancamentoId: 't4', contentBase64: null },
    { id: 'c5', nome: 'pix_doacao_missoes_beatriz.pdf', data: '2026-12-03', tipoArquivo: 'PDF', tamanho: '198 KB', lancamentoId: 't5', contentBase64: null },
    { id: 'c6', nome: 'pix_marcos_vinicius_02dez.png', data: '2026-12-02', tipoArquivo: 'Imagem', tamanho: '190 KB', lancamentoId: 't7', contentBase64: null },
    { id: 'c7', nome: 'comprovante_agua_dez2026.pdf', data: '2026-12-02', tipoArquivo: 'PDF', tamanho: '275 KB', lancamentoId: 't8', contentBase64: null },
    { id: 'c8', nome: 'pix_helena_costa_01dez.jpg', data: '2026-12-01', tipoArquivo: 'Imagem', tamanho: '412 KB', lancamentoId: 't10', contentBase64: null },
    { id: 'c9', nome: 'recibo_manutencao_som_dez.pdf', data: '2026-12-01', tipoArquivo: 'PDF', tamanho: '340 KB', lancamentoId: 't12', contentBase64: null },
    { id: 'c10', nome: 'comprovante_pix_nov_ana_paula.pdf', data: '2026-11-28', tipoArquivo: 'PDF', tamanho: '176 KB', lancamentoId: 't14', contentBase64: null },
    { id: 'c11', nome: 'nota_fiscal_papelaria_sem_vinculo.pdf', data: '2026-12-04', tipoArquivo: 'PDF', tamanho: '295 KB', lancamentoId: null, contentBase64: null },
  ];
}

export function createMemoryStore() {
  const store = {
    storage: getStorageMode(),
    users: [],
    churches: [],
    memberships: [],
    currentChurchId: null,
    members: createInitialMembers(),    transactions: createInitialTransactions(),
    receipts: createInitialReceipts(),
    reconciliations: {
      '2026-12': {
        month: '2026-12',
        externalSystemTotal: 6918.00,
        closed: false,
        closedAt: null,
        closedBy: null,
        note: '',
        confirmWithDivergence: false,
      },
    },
    auditLogs: [],
    nextSeq: 100,
    generateId(prefix) {
      store.nextSeq += 1;
      return `${prefix}${store.nextSeq}`;
    },
    addAuditLog({ action, entity, entityId, user, summary, details = {} }) {
      const entry = {
        id: store.generateId('log'),
        timestamp: new Date().toISOString(),
        action,
        entity,
        entityId,
        userId: user?.id || null,
        userName: user?.nome || 'Sistema',
        userRole: user?.role || null,
        summary,
        details,
      };
      store.auditLogs.unshift(entry);
      return entry;
    },
  };

  return store;
}

// Store vazio para produção (postgres): nenhum dado sintético de demonstração.
export function createEmptyStore() {
  const store = {
    storage: 'postgres',
    users: [],
    churches: [],
    memberships: [],
    currentChurchId: null,
    members: [],
    transactions: [],
    receipts: [],
    reconciliations: {},
    auditLogs: [],
    nextSeq: 100,
    generateId(prefix) {
      store.nextSeq += 1;
      return `${prefix}${store.nextSeq}`;
    },
    addAuditLog({ action, entity, entityId, user, summary, details = {} }) {
      const entry = {
        id: store.generateId('log'),
        timestamp: new Date().toISOString(),
        action,
        entity,
        entityId,
        userId: user?.id || null,
        userName: user?.nome || 'Sistema',
        userRole: user?.role || null,
        summary,
        details,
      };
      store.auditLogs.unshift(entry);
      return entry;
    },
  };
  return store;
}

export const defaultStore = createMemoryStore();

// =============================================================================
// Espaços por igreja (multi-tenant), contas e persistência por escopo
// =============================================================================
let appSchemaReady = false;

function randomAccessCode() {
  return crypto.randomBytes(4).toString('hex').toUpperCase(); // 8 caracteres
}

function generateEntityId(prefix) {
  return `${prefix}${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

async function withAppPool(callback) {
  const pool = getPostgresPool();
  try {
    if (!appSchemaReady) {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS lumina_users (
          id TEXT PRIMARY KEY,
          nome TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          default_role TEXT,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
      // Migração leve da tabela de usuários legada (coluna role → default_role)
      try {
        await pool.query(
          'ALTER TABLE lumina_users ADD COLUMN IF NOT EXISTS default_role TEXT'
        );
        await pool.query(
          'UPDATE lumina_users SET default_role = role WHERE default_role IS NULL AND role IS NOT NULL'
        );
        await pool.query('ALTER TABLE lumina_users DROP COLUMN IF EXISTS role');
      } catch {
        // Tabela já está no formato novo
      }
      await pool.query(`
        CREATE TABLE IF NOT EXISTS lumina_churches (
          id TEXT PRIMARY KEY,
          nome TEXT NOT NULL,
          access_code TEXT NOT NULL UNIQUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS lumina_memberships (
          user_id TEXT NOT NULL,
          church_id TEXT NOT NULL,
          role TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (user_id, church_id)
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS lumina_state (
          church_id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
      // Migração leve da tabela de usuários legada (coluna role → default_role)
      try {
        await pool.query(
          'ALTER TABLE lumina_users ADD COLUMN IF NOT EXISTS default_role TEXT'
        );
        await pool.query(
          'UPDATE lumina_users SET default_role = role WHERE default_role IS NULL AND role IS NOT NULL'
        );
        await pool.query('ALTER TABLE lumina_users DROP COLUMN IF EXISTS role');
      } catch {
        // Tabela já está no formato novo
      }
      appSchemaReady = true;
    }
    return await callback(pool);
  } finally {
    await pool.end();
  }
}

// Lista os vínculos de uma igreja (para resolver os responsáveis pelo espaço).
export async function findUserById(store, userId) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT id, nome, email, default_role FROM lumina_users WHERE id = $1',
        [userId]
      );
      const row = res.rows[0];
      if (!row) return null;
      return {
        id: row.id,
        nome: row.nome,
        email: row.email,
        defaultRole: row.default_role || 'tesoureira',
      };
    });
  }
  return store.users.find((u) => u.id === userId) || null;
}

export async function listChurchMemberships(store, churchId) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT user_id, role FROM lumina_memberships WHERE church_id = $1 ORDER BY created_at ASC',
        [churchId]
      );
      return res.rows.map((r) => ({ userId: r.user_id, role: r.role }));
    });
  }
  return store.memberships.filter((m) => m.churchId === churchId);
}

export function generateUserId(store) {
  if (getStorageMode() === 'postgres') {
    return crypto.randomUUID();
  }
  return store.generateId('u');
}

export async function findUserByEmail(store, email) {
  const normalized = String(email).trim().toLowerCase();
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT id, nome, email, default_role, password_hash FROM lumina_users WHERE email = $1',
        [normalized]
      );
      if (!res.rows[0]) return null;
      const row = res.rows[0];
      return {
        id: row.id,
        nome: row.nome,
        email: row.email,
        defaultRole: row.default_role || 'tesoureira',
        passwordHash: row.password_hash,
      };
    });
  }
  return store.users.find((u) => u.email === normalized) || null;
}

export async function insertUser(store, user) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      await pool.query(
        `INSERT INTO lumina_users (id, nome, email, default_role, password_hash)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, user.nome, user.email, user.defaultRole, user.passwordHash]
      );
      return user;
    });
  }
  store.users.push(user);
  return user;
}

export async function createChurchRecord(store, nome) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const church = {
          id: generateEntityId('ig'),
          nome: nome.trim(),
          accessCode: randomAccessCode(),
        };
        try {
          await pool.query(
            'INSERT INTO lumina_churches (id, nome, access_code) VALUES ($1, $2, $3)',
            [church.id, church.nome, church.accessCode]
          );
          return church;
        } catch (err) {
          if (err.code === '23505') continue; // access_code duplicado, tenta de novo
          throw err;
        }
      }
      throw new Error('Não foi possível gerar um código de acesso único.');
    });
  }
  const church = {
    id: generateEntityId('ig'),
    nome: nome.trim(),
    accessCode: randomAccessCode(),
  };
  store.churches.push(church);
  return church;
}

export async function findChurchByCode(store, code) {
  const normalized = String(code).trim().toUpperCase();
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT id, nome, access_code FROM lumina_churches WHERE access_code = $1',
        [normalized]
      );
      if (!res.rows[0]) return null;
      return {
        id: res.rows[0].id,
        nome: res.rows[0].nome,
        accessCode: res.rows[0].access_code,
      };
    });
  }
  return store.churches.find((c) => c.accessCode === normalized) || null;
}

export async function getChurchById(store, churchId) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT id, nome, access_code FROM lumina_churches WHERE id = $1',
        [churchId]
      );
      if (!res.rows[0]) return null;
      return {
        id: res.rows[0].id,
        nome: res.rows[0].nome,
        accessCode: res.rows[0].access_code,
      };
    });
  }
  return store.churches.find((c) => c.id === churchId) || null;
}

export async function insertMembership(store, userId, churchId, role) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      await pool.query(
        'INSERT INTO lumina_memberships (user_id, church_id, role) VALUES ($1, $2, $3)',
        [userId, churchId, role]
      );
      return { userId, churchId, role };
    });
  }
  const membership = { userId, churchId, role };
  store.memberships.push(membership);
  return membership;
}

export async function findMembershipsByUser(store, userId) {
  if (getStorageMode() === 'postgres') {
    return withAppPool(async (pool) => {
      const res = await pool.query(
        'SELECT user_id, church_id, role FROM lumina_memberships WHERE user_id = $1 ORDER BY created_at ASC',
        [userId]
      );
      return res.rows.map((r) => ({ userId: r.user_id, churchId: r.church_id, role: r.role }));
    });
  }
  return store.memberships.filter((m) => m.userId === userId);
}

// Carrega o estado financeiro da igreja do banco para a memória.
// Em serverless (Vercel) várias instâncias atendem em paralelo: hidratar
// sempre do banco evita dados desatualizados entre instâncias.
export async function ensureChurchState(store, churchId) {
  if (getStorageMode() !== 'postgres') {
    store.currentChurchId = store.currentChurchId || churchId || 'local';
    return store;
  }
  if (!churchId) {
    return store;
  }
  const data = await withAppPool(async (pool) => {
    const res = await pool.query('SELECT data FROM lumina_state WHERE church_id = $1', [
      churchId,
    ]);
    return res.rows[0]?.data || null;
  });

  store.members = data?.members || [];
  store.transactions = data?.transactions || [];
  store.receipts = data?.receipts || [];
  store.reconciliations = data?.reconciliations || {};
  store.auditLogs = data?.auditLogs || [];
  store.nextSeq = data?.nextSeq || 100;
  store.currentChurchId = churchId;
  store.__hydrated = true;
  return store;
}

// Salva o estado financeiro da igreja após mutações (write-through)
export async function persistChurchState(store, churchId) {
  if (getStorageMode() !== 'postgres') {
    return store;
  }
  const data = {
    members: store.members,
    transactions: store.transactions,
    receipts: store.receipts,
    reconciliations: store.reconciliations,
    auditLogs: store.auditLogs,
    nextSeq: store.nextSeq,
  };
  await withAppPool(async (pool) => {
    await pool.query(
      `INSERT INTO lumina_state (church_id, data, updated_at)
       VALUES ($1, $2, now())
       ON CONFLICT (church_id) DO UPDATE SET data = $2, updated_at = now()`,
      [churchId, JSON.stringify(data)]
    );
  });
  return store;
}
