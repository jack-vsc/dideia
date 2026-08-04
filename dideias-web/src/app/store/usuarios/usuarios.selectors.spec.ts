import { selectOpcoesSeletorRe } from './usuarios.selectors';

describe('selectOpcoesSeletorRe', () => {
  it('deve montar label no formato "RE - Nome"', () => {
    const resultado = selectOpcoesSeletorRe.projector([
      { re: 'RE000001', nome: 'Ana Silva' },
      { re: 'RE000002', nome: 'Bruno Costa' },
    ]);

    expect(resultado).toEqual([
      { re: 'RE000001', nome: 'Ana Silva', label: 'RE000001 - Ana Silva' },
      { re: 'RE000002', nome: 'Bruno Costa', label: 'RE000002 - Bruno Costa' },
    ]);
  });

  it('deve usar só o RE quando o nome estiver vazio ou só espaços', () => {
    const resultado = selectOpcoesSeletorRe.projector([
      { re: 'RE000003', nome: '' },
      { re: 'RE000004', nome: '   ' },
    ]);

    expect(resultado.map((o) => o.label)).toEqual(['RE000003', 'RE000004']);
  });
});
