import { describe, it, expect, afterEach } from 'vitest';
import {
  validateTransactionInput,
  findPossibleDuplicate,
  computeMonthSummary,
  computeCategories,
  computeSixMonthsFlow,
  computeReport,
  computeReconciliation,
} from '../api/finance.js';
import { createMemoryStore, getPostgresPool } from '../api/store.js';
import { getJwtSecret } from '../api/auth.js';

describe('Regras financeiras e cálculos — Lumina', () => {
  const originalStorage = process.env.LUMINA_STORAGE;
  const originalDbUrl = process.env.DATABASE_URL;
  const originalNodeEnv = process.env.NODE_ENV;
  const originalJwtSecret = process.env.JWT_SECRET;

  afterEach(() => {
    process.env.LUMINA_STORAGE = originalStorage;
    process.env.DATABASE_URL = originalDbUrl;
    process.env.NODE_ENV = originalNodeEnv;
    process.env.JWT_SECRET = originalJwtSecret;
  });

  it('valida valor > 0 e data válida', () => {
    const store = createMemoryStore();

    const zeroVal = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: true,
        categoria: 'Oferta',
        valor: 0,
        data: '2026-12-05',
        formaPagamento: 'PIX',
      },
      { members: store.members }
    );
    expect(zeroVal.valid).toBe(false);
    expect(zeroVal.errors.valor).toBeTruthy();

    const invalidDate = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: true,
        categoria: 'Oferta',
        valor: 150,
        data: '2026-02-30',
        formaPagamento: 'PIX',
      },
      { members: store.members }
    );
    expect(invalidDate.valid).toBe(false);
    expect(invalidDate.errors.data).toBeTruthy();

    const validPtBr = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: true,
        categoria: 'Oferta',
        valor: '1.250,50',
        data: '2026-12-05',
        formaPagamento: 'Dinheiro',
      },
      { members: store.members }
    );
    expect(validPtBr.valid).toBe(true);
    expect(validPtBr.normalized.valor).toBe(1250.5);
  });

  it('trata ofertório coletivo sem membroId e exige membroId em receita individual', () => {
    const store = createMemoryStore();

    const individualSemMembro = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: false,
        membroId: null,
        categoria: 'Dízimo',
        valor: 300,
        data: '2026-12-05',
        formaPagamento: 'PIX',
      },
      { members: store.members }
    );
    expect(individualSemMembro.valid).toBe(false);
    expect(individualSemMembro.errors.membroId).toBeTruthy();

    const coletivo = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: true,
        membroId: 'm1',
        categoria: 'Oferta',
        valor: 450,
        data: '2026-12-05',
        formaPagamento: 'Dinheiro',
      },
      { members: store.members }
    );
    expect(coletivo.valid).toBe(true);
    expect(coletivo.normalized.coletivo).toBe(true);
    expect(coletivo.normalized.membroId).toBeNull();
  });

  it('gera alertas não bloqueantes para valor >= 5000 e data fora do mês de referência', () => {
    const store = createMemoryStore();
    const res = validateTransactionInput(
      {
        tipo: 'receita',
        coletivo: true,
        categoria: 'Doação Especial',
        valor: 5000,
        data: '2026-11-29',
        formaPagamento: 'PIX',
      },
      { members: store.members, referenceMonth: '2026-12' }
    );

    expect(res.valid).toBe(true);
    expect(res.alerts.map((a) => a.code)).toEqual(
      expect.arrayContaining(['HIGH_VALUE', 'DATE_OUTSIDE_MONTH'])
    );
  });

  it('detecta possível duplicidade por tipo, data, valor e origem', () => {
    const store = createMemoryStore();
    const dup = findPossibleDuplicate(store.transactions, {
      tipo: 'receita',
      data: '2026-12-05',
      valor: 1250,
      coletivo: false,
      membroId: 'm1',
    });
    expect(dup).not.toBeNull();
    expect(dup.id).toBe('t1');

    const ignoredSelf = findPossibleDuplicate(
      store.transactions,
      {
        tipo: 'receita',
        data: '2026-12-05',
        valor: 1250,
        coletivo: false,
        membroId: 'm1',
      },
      't1'
    );
    expect(ignoredSelf).toBeNull();
  });

  it('calcula totais mensais, categorias e fluxo de 6 meses Jul-Dez/2026 corretamente', () => {
    const store = createMemoryStore();

    const decSummary = computeMonthSummary(store.transactions, '2026-12');
    expect(decSummary).toEqual({
      receitas: 8450,
      despesas: 2180,
      saldo: 6270,
      count: 13,
    });

    const novSummary = computeMonthSummary(store.transactions, '2026-11');
    expect(novSummary).toEqual({
      receitas: 7520,
      despesas: 2290,
      saldo: 5230,
      count: 8,
    });

    const categories = computeCategories(store.transactions, '2026-12', decSummary);
    expect(categories.length).toBeGreaterThan(0);
    const totalReceitaCat = categories
      .filter((c) => c.tipo === 'receita')
      .reduce((sum, c) => sum + c.valor, 0);
    expect(totalReceitaCat).toBe(8450);

    const sixMonths = computeSixMonthsFlow(store.transactions);
    expect(sixMonths).toHaveLength(6);
    expect(sixMonths[0].id).toBe('2026-07');
    expect(sixMonths[5].id).toBe('2026-12');
    expect(sixMonths[5].receitas).toBe(8450);
  });

  it('calcula relatório por intervalo e conciliação matemática de Dezembro 2026', () => {
    const store = createMemoryStore();

    const report = computeReport(store.transactions, '2026-11-01', '2026-12-31');
    expect(report.totals.receitas).toBe(15970);
    expect(report.totals.despesas).toBe(4470);
    expect(report.totals.saldo).toBe(11500);
    expect(report.transactions).toHaveLength(21);

    const rec = computeReconciliation({
      transactions: store.transactions,
      receipts: store.receipts,
      monthId: '2026-12',
      reconciliationRecord: store.reconciliations['2026-12'],
      auditLogs: store.auditLogs,
    });

    expect(rec.luminaReceitas).toBe(8450);
    expect(rec.luminaDespesas).toBe(2180);
    expect(rec.externalSystemTotal).toBe(6918);
    expect(rec.difference).toBe(1532);
    expect(rec.pendingTransfer).toHaveLength(2);
    expect(rec.pendingTransferTotal).toBe(1532);
    expect(rec.byPaymentMethod.PIX + rec.byPaymentMethod.Dinheiro + rec.byPaymentMethod.Boleto).toBe(
      8450
    );
  });

  it('exige DATABASE_URL em modo postgres e JWT_SECRET em produção sem fallback hardcoded', () => {
    process.env.LUMINA_STORAGE = 'postgres';
    delete process.env.DATABASE_URL;
    expect(() => getPostgresPool()).toThrow(/DATABASE_URL/);

    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);
  });
});
