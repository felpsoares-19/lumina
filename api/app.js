import express from 'express';
import {
  defaultStore,
  createEmptyStore,
  getStorageMode,
  getPostgresPool,
  ensureChurchState,
  persistChurchState,
} from './store.js';
import {
  requireAuth,
  requireRole,
  handleLogin,
  handleRegister,
  handleMe,
  handleChurchCreate,
  handleChurchJoin,
  handleChurchInfo,
} from './auth.js';
import {
  isValidDateISO,
  roundCurrency,
  validateTransactionInput,
  findPossibleDuplicate,
  getPreviousMonthId,
  computeMonthSummary,
  computeCategories,
  computeSixMonthsFlow,
  getMonthWindow,
  getPreviousMonthWindow,
  computeWindowSummary,
  computeReport,
  computeReconciliation,
} from './finance.js';

function isValidMonthId(month) {
  return typeof month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

// Encapsula handlers async para repassar erros ao Express
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function createApp({ store = defaultStore } = {}) {
  const app = express();

  app.use(express.json({ limit: '5mb' }));

  // Public routes
  app.get('/api/health', async (_req, res) => {
    const storage = getStorageMode();
    if (storage === 'postgres') {
      try {
        const pool = getPostgresPool();
        await pool.query('SELECT 1');
        await pool.end();
        return res.json({ ok: true, storage });
      } catch (err) {
        return res.status(500).json({ ok: false, storage, error: err.message });
      }
    }
    return res.json({ ok: true, storage });
  });

  app.post('/api/auth/login', (req, res) => handleLogin(req, res, store));
  app.post('/api/auth/register', (req, res) => handleRegister(req, res, store));

  // Protect all remaining /api/* routes
  app.use('/api', requireAuth);

  app.get('/api/auth/me', handleMe);

  // Espaço da igreja (criar/entrar por código de acesso)
  app.get('/api/church', wrap((req, res) => handleChurchInfo(req, res, store)));
  app.post('/api/church', wrap((req, res) => handleChurchCreate(req, res, store)));
  app.post('/api/church/join', wrap((req, res) => handleChurchJoin(req, res, store)));

  // Todas as rotas de dados exigem vínculo com um espaço de igreja e carregam
  // o estado financeiro do escopo antes de responder
  app.use('/api', (req, res, next) => {
    if (!req.user.churchId) {
      return res.status(409).json({
        error: 'Crie ou entre em um espaço de igreja para acessar os dados.',
        code: 'NO_CHURCH',
      });
    }
    return wrap(async () => {
      await ensureChurchState(store, req.user.churchId);
      next();
    })(req, res, next);
  });

  // Dashboard
  app.get('/api/dashboard', (req, res) => {
    const month = typeof req.query.month === 'string' && req.query.month ? req.query.month : '2026-12';
    if (!isValidMonthId(month)) {
      return res.status(400).json({ error: 'Parâmetro month inválido. Use YYYY-MM.' });
    }

    // Janela de 6 meses terminando no mês selecionado (vira o ano sozinha).
    const window6 = getMonthWindow(month);
    const prevWindow = getPreviousMonthWindow(month);

    // Cards: totais agregados dos 6 meses. Sem valores sintéticos.
    const summary = computeWindowSummary(store.transactions, window6);
    const previousSummary = computeWindowSummary(store.transactions, prevWindow);

    // Gráfico: meses da janela, só dados reais.
    const sixMonths = computeSixMonthsFlow(store.transactions, window6, {});

    // Distribuição por categoria continua no mês selecionado.
    const categories = computeCategories(
      store.transactions,
      month,
      computeMonthSummary(store.transactions, month, {})
    );

    const monthTxs = store.transactions
      .filter((t) => t.data.startsWith(month))
      .slice()
      .sort((a, b) => b.data.localeCompare(a.data));

    const recent = monthTxs.slice(0, 6).map((t) => {
      const member = t.membroId
        ? store.members.find((m) => m.id === t.membroId)
        : null;
      return {
        ...t,
        membroNome: t.coletivo ? 'Lançamento coletivo' : member?.nome || null,
      };
    });

    return res.json({
      month,
      summary,
      previousSummary,
      sixMonths,
      categories,
      recent,
      pendingTransferCount: store.transactions.filter(
        (t) => !t.transferido && window6.some((w) => t.data.startsWith(w.id))
      ).length,
    });
  });

  // Members
  app.get('/api/members', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status : 'todos';

    const members = store.members
      .filter((m) => {
        if (status === 'ativos') return m.ativo;
        if (status === 'inativos') return !m.ativo;
        return true;
      })
      .filter((m) => {
        if (!q) return true;
        return (
          m.nome.toLowerCase().includes(q) ||
          (m.telefone || '').toLowerCase().includes(q)
        );
      });

    return res.json({
      total: store.members.length,
      activeCount: store.members.filter((m) => m.ativo).length,
      members,
    });
  });

  app.post('/api/members', requireRole('tesoureira'), async (req, res) => {
    const { nome, telefone, ativo, obs } = req.body || {};
    if (typeof nome !== 'string' || !nome.trim()) {
      return res.status(400).json({ error: 'Nome do membro é obrigatório.' });
    }

    const member = {
      id: store.generateId('m'),
      nome: nome.trim(),
      telefone: typeof telefone === 'string' ? telefone.trim() : '',
      ativo: ativo !== undefined ? Boolean(ativo) : true,
      desde: new Date().toISOString().slice(0, 10),
      obs: typeof obs === 'string' ? obs.trim() : '',
    };

    store.members.unshift(member);
    store.addAuditLog({
      action: 'MEMBER_CREATED',
      entity: 'member',
      entityId: member.id,
      user: req.user,
      summary: `Membro cadastrado: ${member.nome}`,
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.status(201).json({ member });
  });

  app.patch('/api/members/:id', requireRole('tesoureira'), async (req, res) => {
    const member = store.members.find((m) => m.id === req.params.id);
    if (!member) {
      return res.status(404).json({ error: 'Membro não encontrado.' });
    }

    const { nome, telefone, ativo, obs } = req.body || {};
    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        return res.status(400).json({ error: 'Nome do membro não pode ficar vazio.' });
      }
      member.nome = nome.trim();
    }
    if (telefone !== undefined) {
      member.telefone = typeof telefone === 'string' ? telefone.trim() : '';
    }
    if (ativo !== undefined) {
      member.ativo = Boolean(ativo);
    }
    if (obs !== undefined) {
      member.obs = typeof obs === 'string' ? obs.trim() : '';
    }

    store.addAuditLog({
      action: 'MEMBER_UPDATED',
      entity: 'member',
      entityId: member.id,
      user: req.user,
      summary: `Membro atualizado: ${member.nome}`,
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ member });
  });

  // Transactions
  app.get('/api/transactions', (req, res) => {
    const month = typeof req.query.month === 'string' ? req.query.month.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const tipo = typeof req.query.tipo === 'string' ? req.query.tipo.trim() : '';
    const formaPagamento =
      typeof req.query.formaPagamento === 'string' ? req.query.formaPagamento.trim() : '';
    const transferido =
      typeof req.query.transferido === 'string' ? req.query.transferido.trim() : '';
    const start = typeof req.query.start === 'string' ? req.query.start.trim() : '';
    const end = typeof req.query.end === 'string' ? req.query.end.trim() : '';

    const filtered = store.transactions
      .filter((t) => {
        if (start || end) {
          if (start && t.data < start) return false;
          if (end && t.data > end) return false;
          return true;
        }
        if (month && month !== 'todos') {
          return t.data.startsWith(month);
        }
        return true;
      })
      .filter((t) => (!tipo || tipo === 'todos' ? true : t.tipo === tipo))
      .filter((t) =>
        !formaPagamento || formaPagamento === 'todas'
          ? true
          : t.formaPagamento === formaPagamento
      )
      .filter((t) => {
        if (!transferido || transferido === 'todos') return true;
        if (transferido === 'true' || transferido === 'transferido') return t.transferido;
        if (transferido === 'false' || transferido === 'pendente') return !t.transferido;
        return true;
      })
      .filter((t) => {
        if (!q) return true;
        const memberName = t.membroId
          ? (store.members.find((m) => m.id === t.membroId)?.nome || '').toLowerCase()
          : '';
        return (
          t.descricao.toLowerCase().includes(q) ||
          t.categoria.toLowerCase().includes(q) ||
          (t.observacoes || '').toLowerCase().includes(q) ||
          memberName.includes(q)
        );
      })
      .slice()
      .sort((a, b) => b.data.localeCompare(a.data));

    const receitas = roundCurrency(
      filtered.filter((t) => t.tipo === 'receita').reduce((s, t) => s + t.valor, 0)
    );
    const despesas = roundCurrency(
      filtered.filter((t) => t.tipo === 'despesa').reduce((s, t) => s + t.valor, 0)
    );

    return res.json({
      totals: {
        receitas,
        despesas,
        saldo: roundCurrency(receitas - despesas),
        count: filtered.length,
      },
      transactions: filtered,
    });
  });

  app.post('/api/transactions', requireRole('tesoureira'), async (req, res) => {
    const body = req.body || {};
    const { valid, errors, alerts, normalized } = validateTransactionInput(body, {
      members: store.members,
      referenceMonth: body.referenceMonth,
    });

    if (!valid) {
      return res.status(400).json({ error: 'Dados do lançamento inválidos.', errors });
    }

    const duplicate = findPossibleDuplicate(store.transactions, normalized);
    if (duplicate && body.confirmDuplicate !== true) {
      return res.status(409).json({
        error: 'Possível lançamento duplicado encontrado nesta data e valor.',
        code: 'POSSIBLE_DUPLICATE',
        duplicate,
      });
    }

    const member = normalized.membroId
      ? store.members.find((m) => m.id === normalized.membroId)
      : null;

    const defaultDesc =
      normalized.tipo === 'receita'
        ? normalized.coletivo
          ? `${normalized.categoria} coletiva`
          : `${normalized.categoria} — ${member ? member.nome : ''}`
        : `${normalized.categoria}${
            normalized.observacoes ? ' — ' + normalized.observacoes.slice(0, 36) : ''
          }`;

    const tx = {
      id: store.generateId('t'),
      ...normalized,
      descricao: normalized.descricao || defaultDesc,
      recebido: true,
      transferido: false,
    };

    if (tx.comprovanteId) {
      const receipt = store.receipts.find((r) => r.id === tx.comprovanteId);
      if (receipt) {
        for (const other of store.transactions) {
          if (other.comprovanteId === receipt.id) other.comprovanteId = null;
        }
        receipt.lancamentoId = tx.id;
      } else {
        tx.comprovanteId = null;
      }
    }

    store.transactions.unshift(tx);
    store.addAuditLog({
      action: 'TRANSACTION_CREATED',
      entity: 'transaction',
      entityId: tx.id,
      user: req.user,
      summary: `Lançamento criado: ${tx.descricao} (R$ ${tx.valor.toFixed(2)})`,
      details: { tipo: tx.tipo, valor: tx.valor, data: tx.data },
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.status(201).json({ transaction: tx, alerts });
  });

  app.delete('/api/transactions', requireRole('tesoureira'), async (req, res) => {
    const body = req.body || {};
    const ids = Array.isArray(body.ids) ? body.ids.filter((id) => typeof id === 'string') : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Informe os lançamentos a excluir.' });
    }

    const idSet = new Set(ids);
    const removed = store.transactions.filter((t) => idSet.has(t.id));
    if (removed.length === 0) {
      return res.status(404).json({ error: 'Nenhum lançamento encontrado para excluir.' });
    }

    // Desvincula comprovantes dos lançamentos excluídos
    const removedIds = new Set(removed.map((t) => t.id));
    for (const receipt of store.receipts) {
      if (receipt.lancamentoId && removedIds.has(receipt.lancamentoId)) {
        receipt.lancamentoId = null;
      }
    }
    for (const tx of removed) {
      if (tx.comprovanteId) {
        const receipt = store.receipts.find((r) => r.id === tx.comprovanteId);
        if (receipt) receipt.lancamentoId = null;
      }
    }

    store.transactions = store.transactions.filter((t) => !removedIds.has(t.id));
    store.addAuditLog({
      action: 'TRANSACTIONS_DELETED',
      entity: 'transaction',
      entityId: removed.map((t) => t.id).join(','),
      user: req.user,
      summary: `${removed.length} lançamento(s) excluído(s) em lote`,
      details: { ids: removed.map((t) => t.id) },
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ deleted: removed.map((t) => t.id) });
  });

  app.patch('/api/transactions/:id', requireRole('tesoureira'), async (req, res) => {
    const existing = store.transactions.find((t) => t.id === req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Lançamento não encontrado.' });
    }

    const body = req.body || {};
    if (body.transferido !== undefined && body.transferido !== existing.transferido) {
      return res.status(403).json({
        error: 'Apenas o perfil fechamento pode alterar o status de transferência.',
      });
    }

    const candidate = {
      tipo: body.tipo !== undefined ? body.tipo : existing.tipo,
      coletivo: body.coletivo !== undefined ? body.coletivo : existing.coletivo,
      membroId: body.membroId !== undefined ? body.membroId : existing.membroId,
      categoria: body.categoria !== undefined ? body.categoria : existing.categoria,
      valor: body.valor !== undefined ? body.valor : existing.valor,
      data: body.data !== undefined ? body.data : existing.data,
      formaPagamento:
        body.formaPagamento !== undefined ? body.formaPagamento : existing.formaPagamento,
      descricao: body.descricao !== undefined ? body.descricao : existing.descricao,
      observacoes: body.observacoes !== undefined ? body.observacoes : existing.observacoes,
      comprovanteId:
        body.comprovanteId !== undefined ? body.comprovanteId : existing.comprovanteId,
    };

    const { valid, errors, alerts, normalized } = validateTransactionInput(candidate, {
      members: store.members,
      referenceMonth: body.referenceMonth,
    });

    if (!valid) {
      return res.status(400).json({ error: 'Dados do lançamento inválidos.', errors });
    }

    const duplicate = findPossibleDuplicate(store.transactions, normalized, existing.id);
    if (duplicate && body.confirmDuplicate !== true) {
      return res.status(409).json({
        error: 'Possível lançamento duplicado encontrado nesta data e valor.',
        code: 'POSSIBLE_DUPLICATE',
        duplicate,
      });
    }

    const prevSnapshot = { valor: existing.valor, data: existing.data, categoria: existing.categoria };
    Object.assign(existing, {
      ...normalized,
      descricao: normalized.descricao || existing.descricao,
    });

    if (body.comprovanteId !== undefined) {
      for (const r of store.receipts) {
        if (r.lancamentoId === existing.id && r.id !== existing.comprovanteId) {
          r.lancamentoId = null;
        }
      }
      if (existing.comprovanteId) {
        const receipt = store.receipts.find((r) => r.id === existing.comprovanteId);
        if (receipt) {
          receipt.lancamentoId = existing.id;
        } else {
          existing.comprovanteId = null;
        }
      }
    }

    store.addAuditLog({
      action: 'TRANSACTION_UPDATED',
      entity: 'transaction',
      entityId: existing.id,
      user: req.user,
      summary: `Lançamento editado: ${existing.descricao}`,
      details: { anterior: prevSnapshot, atual: { valor: existing.valor, data: existing.data, categoria: existing.categoria } },
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ transaction: existing, alerts });
  });

  app.patch('/api/transactions/:id/transfer', requireRole('fechamento'), async (req, res) => {
    const tx = store.transactions.find((t) => t.id === req.params.id);
    if (!tx) {
      return res.status(404).json({ error: 'Lançamento não encontrado.' });
    }

    const { transferido } = req.body || {};
    if (typeof transferido !== 'boolean') {
      return res.status(400).json({ error: 'Informe transferido como boolean.' });
    }

    tx.transferido = transferido;
    store.addAuditLog({
      action: 'TRANSACTION_TRANSFER_UPDATED',
      entity: 'transaction',
      entityId: tx.id,
      user: req.user,
      summary: `Lançamento ${tx.id} marcado como ${transferido ? 'transferido' : 'pendente'} no PROMESSA MAIS`,
      details: { transferido },
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ transaction: tx });
  });

  // Receipts
  app.get('/api/receipts', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const linked = typeof req.query.linked === 'string' ? req.query.linked : 'todos';

    const receipts = store.receipts
      .filter((r) => {
        if (linked === 'vinculados') return Boolean(r.lancamentoId);
        if (linked === 'sem-vinculo') return !r.lancamentoId;
        return true;
      })
      .filter((r) => {
        if (!q) return true;
        const tx = r.lancamentoId
          ? store.transactions.find((t) => t.id === r.lancamentoId)
          : null;
        return (
          r.nome.toLowerCase().includes(q) ||
          r.data.includes(q) ||
          (tx && tx.descricao.toLowerCase().includes(q))
        );
      });

    return res.json({ receipts });
  });

  app.post('/api/receipts', requireRole('tesoureira'), async (req, res) => {
    const { nome, data, tipoArquivo, tamanho, contentBase64, lancamentoId } = req.body || {};
    if (typeof nome !== 'string' || !nome.trim()) {
      return res.status(400).json({ error: 'Nome do arquivo do comprovante é obrigatório.' });
    }

    const resolvedDate =
      typeof data === 'string' && data.trim()
        ? data.trim()
        : new Date().toISOString().slice(0, 10);
    if (!isValidDateISO(resolvedDate)) {
      return res.status(400).json({ error: 'Data do comprovante inválida.' });
    }

    let linkedTx = null;
    if (lancamentoId) {
      linkedTx = store.transactions.find((t) => t.id === lancamentoId);
      if (!linkedTx) {
        return res.status(404).json({ error: 'Lançamento para vínculo não encontrado.' });
      }
    }

    const cleanName = nome.trim();
    const resolvedType =
      typeof tipoArquivo === 'string' && tipoArquivo.trim()
        ? tipoArquivo.trim()
        : cleanName.toLowerCase().endsWith('.pdf')
          ? 'PDF'
          : 'Imagem';

    const receipt = {
      id: store.generateId('c'),
      nome: cleanName,
      data: resolvedDate,
      tipoArquivo: resolvedType,
      tamanho: typeof tamanho === 'string' && tamanho.trim() ? tamanho.trim() : '128 KB',
      contentBase64: typeof contentBase64 === 'string' ? contentBase64 : null,
      lancamentoId: linkedTx ? linkedTx.id : null,
    };

    if (linkedTx) {
      for (const r of store.receipts) {
        if (r.lancamentoId === linkedTx.id) r.lancamentoId = null;
      }
      linkedTx.comprovanteId = receipt.id;
    }

    store.receipts.unshift(receipt);
    store.addAuditLog({
      action: 'RECEIPT_UPLOADED',
      entity: 'receipt',
      entityId: receipt.id,
      user: req.user,
      summary: `Comprovante enviado: ${receipt.nome}`,
      details: { lancamentoId: receipt.lancamentoId },
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.status(201).json({ receipt });
  });

  app.patch('/api/receipts/:id/link', requireRole('tesoureira'), async (req, res) => {
    const receipt = store.receipts.find((r) => r.id === req.params.id);
    if (!receipt) {
      return res.status(404).json({ error: 'Comprovante não encontrado.' });
    }

    const rawTxId = req.body?.lancamentoId;
    const lancamentoId =
      typeof rawTxId === 'string' && rawTxId.trim() ? rawTxId.trim() : null;

    let targetTx = null;
    if (lancamentoId) {
      targetTx = store.transactions.find((t) => t.id === lancamentoId);
      if (!targetTx) {
        return res.status(404).json({ error: 'Lançamento para vínculo não encontrado.' });
      }
    }

    // Clear previous transaction reference to this receipt
    for (const tx of store.transactions) {
      if (tx.comprovanteId === receipt.id) tx.comprovanteId = null;
    }

    // Clear previous receipt reference on target transaction
    if (targetTx) {
      for (const otherReceipt of store.receipts) {
        if (otherReceipt.id !== receipt.id && otherReceipt.lancamentoId === targetTx.id) {
          otherReceipt.lancamentoId = null;
        }
      }
      targetTx.comprovanteId = receipt.id;
    }

    receipt.lancamentoId = targetTx ? targetTx.id : null;

    store.addAuditLog({
      action: receipt.lancamentoId ? 'RECEIPT_LINKED' : 'RECEIPT_UNLINKED',
      entity: 'receipt',
      entityId: receipt.id,
      user: req.user,
      summary: receipt.lancamentoId
        ? `Comprovante ${receipt.nome} vinculado ao lançamento ${receipt.lancamentoId}`
        : `Vínculo removido do comprovante ${receipt.nome}`,
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ receipt });
  });

  // Reports (no CSV export endpoint)
  app.get('/api/reports', (req, res) => {
    const start =
      typeof req.query.start === 'string' && req.query.start
        ? req.query.start
        : '2026-12-01';
    const end =
      typeof req.query.end === 'string' && req.query.end ? req.query.end : '2026-12-31';

    if (!isValidDateISO(start) || !isValidDateISO(end)) {
      return res.status(400).json({ error: 'Informe start e end válidos (YYYY-MM-DD).' });
    }
    if (start > end) {
      return res.status(400).json({ error: 'A data inicial deve ser menor ou igual à data final.' });
    }

    const report = computeReport(store.transactions, start, end);
    return res.json(report);
  });

  // Reconciliation
  // Download do comprovante (arquivo original decodificado do base64)
  app.get('/api/receipts/:id/download', async (req, res) => {
    const receipt = store.receipts.find((r) => r.id === req.params.id);
    if (!receipt) {
      return res.status(404).json({ error: 'Comprovante não encontrado.' });
    }
    if (!receipt.contentBase64) {
      return res.status(409).json({ error: 'Este comprovante não possui arquivo anexado.' });
    }
    let buffer;
    try {
      buffer = Buffer.from(receipt.contentBase64, 'base64');
    } catch {
      return res.status(500).json({ error: 'Conteúdo do comprovante corrompido.' });
    }
    const isPdf = (receipt.tipoArquivo || '').toUpperCase() === 'PDF' || receipt.nome.toLowerCase().endsWith('.pdf');
    res.setHeader('Content-Type', isPdf ? 'application/pdf' : 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(receipt.nome)}"`);
    return res.send(buffer);
  });

  app.get('/api/reconciliation', (req, res) => {
    const month =
      typeof req.query.month === 'string' && req.query.month ? req.query.month : '2026-12';
    if (!isValidMonthId(month)) {
      return res.status(400).json({ error: 'Parâmetro month inválido. Use YYYY-MM.' });
    }

    let externalSystemTotal;
    if (req.query.externalSystemTotal !== undefined && req.query.externalSystemTotal !== '') {
      const parsed = Number(req.query.externalSystemTotal);
      if (!Number.isFinite(parsed) || parsed < 0) {
        return res.status(400).json({ error: 'externalSystemTotal inválido.' });
      }
      externalSystemTotal = parsed;
    }

    const record = store.reconciliations[month] || null;
    const reconciliation = computeReconciliation({
      transactions: store.transactions,
      receipts: store.receipts,
      monthId: month,
      externalSystemTotal,
      reconciliationRecord: record,
      auditLogs: store.auditLogs,
    });

    return res.json(reconciliation);
  });

  app.post('/api/reconciliation/close', requireRole('fechamento'), async (req, res) => {
    const { month = '2026-12', externalSystemTotal, note, confirmWithDivergence } =
      req.body || {};

    if (!isValidMonthId(month)) {
      return res.status(400).json({ error: 'Parâmetro month inválido. Use YYYY-MM.' });
    }

    const parsedExt = Number(externalSystemTotal);
    if (externalSystemTotal === undefined || !Number.isFinite(parsedExt) || parsedExt < 0) {
      return res.status(400).json({
        error: 'Informe externalSystemTotal numérico maior ou igual a zero.',
      });
    }

    const preview = computeReconciliation({
      transactions: store.transactions,
      receipts: store.receipts,
      monthId: month,
      externalSystemTotal: parsedExt,
      reconciliationRecord: store.reconciliations[month] || null,
      auditLogs: store.auditLogs,
    });

    const hasDivergence =
      Math.abs(preview.difference) >= 0.01 || preview.pendingTransfer.length > 0;

    if (hasDivergence && confirmWithDivergence !== true) {
      return res.status(409).json({
        error:
          'Existem divergências ou lançamentos pendentes de transferência. Confirme com confirmWithDivergence=true para concluir com ressalva.',
        code: 'RECONCILIATION_DIVERGENCE',
        difference: preview.difference,
        pendingTransferCount: preview.pendingTransfer.length,
      });
    }

    const record = {
      month,
      externalSystemTotal: roundCurrency(parsedExt),
      closed: true,
      closedAt: new Date().toISOString(),
      closedBy: req.user.nome,
      note: typeof note === 'string' ? note.trim() : '',
      confirmWithDivergence: Boolean(confirmWithDivergence),
    };
    store.reconciliations[month] = record;

    store.addAuditLog({
      action: 'RECONCILIATION_CLOSED',
      entity: 'reconciliation',
      entityId: month,
      user: req.user,
      summary: `Conciliação de ${month} fechada (${
        hasDivergence ? 'com ressalva' : 'conciliada'
      })`,
      details: {
        externalSystemTotal: record.externalSystemTotal,
        luminaReceitas: preview.luminaReceitas,
        difference: preview.difference,
        note: record.note,
      },
    });

    const finalReconciliation = computeReconciliation({
      transactions: store.transactions,
      receipts: store.receipts,
      monthId: month,
      reconciliationRecord: record,
      auditLogs: store.auditLogs,
    });

    try {
      await persistChurchState(store, req.user.churchId);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao salvar os dados no banco.', details: err.message });
    }
    return res.json({ reconciliation: finalReconciliation });
  });

  app.use('/api', (_req, res) => {
    return res.status(404).json({ error: 'Endpoint não encontrado.' });
  });

  return app;
}

// Em produção (postgres) o store começa vazio: nada de dados de demonstração.
const app = createApp({ store: getStorageMode() === 'postgres' ? createEmptyStore() : defaultStore });
export default app;
