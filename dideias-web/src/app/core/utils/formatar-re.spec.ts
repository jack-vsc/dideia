import { formatarReComNome } from './formatar-re';

describe('formatarReComNome', () => {
  it('formata RE com nome', () => {
    expect(formatarReComNome('RE123456', 'Maria Silva')).toBe('RE123456 - Maria Silva');
  });

  it('retorna só o RE quando o nome está vazio ou nulo', () => {
    expect(formatarReComNome('RE123456', null)).toBe('RE123456');
    expect(formatarReComNome('RE123456', undefined)).toBe('RE123456');
    expect(formatarReComNome('RE123456', '   ')).toBe('RE123456');
  });

  it('retorna string vazia quando não há RE', () => {
    expect(formatarReComNome(null, 'Maria')).toBe('');
    expect(formatarReComNome(undefined, 'Maria')).toBe('');
    expect(formatarReComNome('', 'Maria')).toBe('');
  });
});
