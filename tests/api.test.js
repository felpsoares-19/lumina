import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../api/app.js';
import { createMemoryStore } from '../api/store.js';

describe('API Express e RBAC — Lumina', () => {
  let store;
  let app;
  const originalStorage = process.env.LUMINA_STORAGE;

  beforeEach(() => {
    process.env.LUMINA_STORAGE = 'memory';
    store = createMemoryStore();
    app = createApp({ store });
  });

  afterEach(() => {
    process.env.LUMINA_STORAGE = originalStorage;
  });

  async function registerAndLogin(role, nome) {
    const email = `${role}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@lumina.local`;
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ nome, email, senha: 'SenhaForte@2026', role });
    expect(reg.status).toBe(201);
    return reg.body.token;
  }

  async function loginAs(role) {
    return registerAndLogin(
      role,
      role === 'tesoureira' ? 'Maria Clara' : 'Lucas Andrade'
    );
  }

  it('expõe /api/health público e exige autenticação nas rotas protegidas', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ ok: true, storage: 'memory' });

    const unauthDash = await request(app).get('/api/dashboard');
    expect(unauthDash.status).toBe(401);

    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);
  });

  it('cadastra conta, autentica via email/senha com bcryptjs e rejeita duplicados', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        nome: 'Maria Clara',
        email: 'tesoureira@lumina.local',
        senha: 'Lumina@2026',
        role: 'tesoureira',
      });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.user.role).toBe('tesoureira');
    expect(registerRes.body.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registerRes.body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('tesoureira@lumina.local');

    const loginOk = await request(app)
      .post('/api/auth/login')
      .send({ email: 'tesoureira@lumina.local', senha: 'Lumina@2026' });
    expect(loginOk.status).toBe(200);
    expect(loginOk.body.token).toBeTruthy();

    const loginFail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'tesoureira@lumina.local', senha: 'errada' });
    expect(loginFail.status).toBe(401);

    const duplicate = await request(app)
      .post('/api/auth/register')
      .send({
        nome: 'Outra Pessoa',
        email: 'TESOUREIRA@lumina.local',
        senha: 'OutraSenha@123',
        role: 'fechamento',
      });
    expect(duplicate.status).toBe(409);

    const invalid = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'X', email: 'sem-email', senha: '123', role: 'outro' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.errors).toEqual(
      expect.objectContaining({ nome: expect.any(String), email: expect.any(String), senha: expect.any(String), role: expect.any(String) })
    );
  });

  it('aplica RBAC rigoroso entre tesoureira e fechamento', async () => {
    const tesoureiraToken = await loginAs('tesoureira');
    const fechamentoToken = await loginAs('fechamento');

    // Tesoureira não pode alterar transferido nem fechar conciliação
    const tesTransfer = await request(app)
      .patch('/api/transactions/t9/transfer')
      .set('Authorization', `Bearer ${tesoureiraToken}`)
      .send({ transferido: true });
    expect(tesTransfer.status).toBe(403);

    const tesClose = await request(app)
      .post('/api/reconciliation/close')
      .set('Authorization', `Bearer ${tesoureiraToken}`)
      .send({ month: '2026-12', externalSystemTotal: 8450 });
    expect(tesClose.status).toBe(403);

    // Fechamento não pode criar/editar lançamentos, membros ou comprovantes
    const fechCreateTx = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${fechamentoToken}`)
      .send({
        tipo: 'receita',
        coletivo: true,
        categoria: 'Oferta',
        valor: 200,
        data: '2026-12-06',
        formaPagamento: 'Dinheiro',
      });
    expect(fechCreateTx.status).toBe(403);

    const fechCreateMember = await request(app)
      .post('/api/members')
      .set('Authorization', `Bearer ${fechamentoToken}`)
      .send({ nome: 'Teste' });
    expect(fechCreateMember.status).toBe(403);

    const fechUploadReceipt = await request(app)
      .post('/api/receipts')
      .set('Authorization', `Bearer ${fechamentoToken}`)
      .send({ nome: 'teste.pdf' });
    expect(fechUploadReceipt.status).toBe(403);
  });

  it('permite ofertório coletivo, trata duplicidade 409 + confirmação e grava auditoria', async () => {
    const token = await loginAs('tesoureira');

    // Receita individual sem membroId falha (400)
    const missingMember = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tipo: 'receita',
        coletivo: false,
        categoria: 'Dízimo',
        valor: 350,
        data: '2026-12-06',
        formaPagamento: 'PIX',
      });
    expect(missingMember.status).toBe(400);

    // Ofertório coletivo sem membroId passa (201)
    const collectiveRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tipo: 'receita',
        coletivo: true,
        categoria: 'Oferta',
        valor: 5100,
        data: '2026-11-30',
        formaPagamento: 'Dinheiro',
        referenceMonth: '2026-12',
      });
    expect(collectiveRes.status).toBe(201);
    expect(collectiveRes.body.transaction.coletivo).toBe(true);
    expect(collectiveRes.body.transaction.membroId).toBeNull();
    expect(collectiveRes.body.alerts.map((a) => a.code)).toEqual(
      expect.arrayContaining(['HIGH_VALUE', 'DATE_OUTSIDE_MONTH'])
    );

    // Duplicidade 409 sem confirmDuplicate e 201 com confirmDuplicate: true
    const dupRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tipo: 'receita',
        coletivo: false,
        membroId: 'm1',
        categoria: 'Dízimo',
        valor: 1250,
        data: '2026-12-05',
        formaPagamento: 'PIX',
      });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.code).toBe('POSSIBLE_DUPLICATE');

    const confirmedRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tipo: 'receita',
        coletivo: false,
        membroId: 'm1',
        categoria: 'Dízimo',
        valor: 1250,
        data: '2026-12-05',
        formaPagamento: 'PIX',
        confirmDuplicate: true,
      });
    expect(confirmedRes.status).toBe(201);

    // Edição grava auditoria
    const editRes = await request(app)
      .patch(`/api/transactions/${confirmedRes.body.transaction.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ observacoes: 'Segunda transferência legítima', confirmDuplicate: true });
    expect(editRes.status).toBe(200);
    expect(store.auditLogs.some((l) => l.action === 'TRANSACTION_UPDATED')).toBe(true);
  });

  it('realiza upload e vínculo de comprovante com lançamento', async () => {
    const token = await loginAs('tesoureira');

    const uploadRes = await request(app)
      .post('/api/receipts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nome: 'comprovante_limpeza_dez.pdf',
        data: '2026-12-03',
        tipoArquivo: 'PDF',
        tamanho: '140 KB',
        contentBase64: 'data:application/pdf;base64,JVBERi0xLjQ=',
      });
    expect(uploadRes.status).toBe(201);
    const receiptId = uploadRes.body.receipt.id;

    const linkRes = await request(app)
      .patch(`/api/receipts/${receiptId}/link`)
      .set('Authorization', `Bearer ${token}`)
      .send({ lancamentoId: 't6' });
    expect(linkRes.status).toBe(200);
    expect(linkRes.body.receipt.lancamentoId).toBe('t6');

    const txRes = await request(app)
      .get('/api/transactions?month=2026-12')
      .set('Authorization', `Bearer ${token}`);
    const t6 = txRes.body.transactions.find((t) => t.id === 't6');
    expect(t6.comprovanteId).toBe(receiptId);
  });

  it('retorna relatório por intervalo sem rota CSV', async () => {
    const token = await loginAs('fechamento');

    const reportRes = await request(app)
      .get('/api/reports?start=2026-11-01&end=2026-12-31')
      .set('Authorization', `Bearer ${token}`);
    expect(reportRes.status).toBe(200);
    expect(reportRes.body.totals).toEqual({
      receitas: 15970,
      despesas: 4470,
      saldo: 11500,
      count: 21,
    });
    expect(reportRes.body.byCategory.length).toBeGreaterThan(0);

    const csvAttempt = await request(app)
      .get('/api/reports/csv?start=2026-12-01&end=2026-12-31')
      .set('Authorization', `Bearer ${token}`);
    expect(csvAttempt.status).toBe(404);
  });

  it('executa fluxo completo de conferência e fechamento matemático da conciliação', async () => {
    const fechamentoToken = await loginAs('fechamento');

    const initialRec = await request(app)
      .get('/api/reconciliation?month=2026-12')
      .set('Authorization', `Bearer ${fechamentoToken}`);
    expect(initialRec.status).toBe(200);
    expect(initialRec.body.luminaReceitas).toBe(8450);
    expect(initialRec.body.externalSystemTotal).toBe(6918);
    expect(initialRec.body.difference).toBe(1532);
    expect(initialRec.body.pendingTransfer).toHaveLength(2);
    expect(initialRec.body.pendingTransferTotal).toBe(1532);

    // Tentar fechar com pendência sem confirmWithDivergence retorna 409
    const blockedClose = await request(app)
      .post('/api/reconciliation/close')
      .set('Authorization', `Bearer ${fechamentoToken}`)
      .send({ month: '2026-12', externalSystemTotal: 6918 });
    expect(blockedClose.status).toBe(409);
    expect(blockedClose.body.code).toBe('RECONCILIATION_DIVERGENCE');

    // Marcar os 2 lançamentos pendentes como transferidos
    for (const txId of ['t9', 't10']) {
      const tr = await request(app)
        .patch(`/api/transactions/${txId}/transfer`)
        .set('Authorization', `Bearer ${fechamentoToken}`)
        .send({ transferido: true });
      expect(tr.status).toBe(200);
      expect(tr.body.transaction.transferido).toBe(true);
    }

    // Fechar com total conferido R$ 8.450,00
    const closeRes = await request(app)
      .post('/api/reconciliation/close')
      .set('Authorization', `Bearer ${fechamentoToken}`)
      .send({
        month: '2026-12',
        externalSystemTotal: 8450,
        note: 'Conciliado integralmente com o PROMESSA MAIS.',
      });
    expect(closeRes.status).toBe(200);
    expect(closeRes.body.reconciliation.closed).toBe(true);
    expect(closeRes.body.reconciliation.difference).toBe(0);
    expect(closeRes.body.reconciliation.pendingTransfer).toHaveLength(0);
    expect(closeRes.body.reconciliation.closedBy).toBe('Lucas Andrade');
    expect(
      closeRes.body.reconciliation.auditLogs.some(
        (log) => log.action === 'RECONCILIATION_CLOSED'
      )
    ).toBe(true);
  });
});
