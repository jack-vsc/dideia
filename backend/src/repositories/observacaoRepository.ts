import { db } from '../config/database';
import { CreateObservacaoData, Observacao, ObservacaoComNome } from '../models/observacao';

const TABLE = 'observacoes';

export const observacaoRepository = {
  async create(data: CreateObservacaoData): Promise<Observacao> {
    const [observacao] = await db<Observacao>(TABLE).insert(data).returning('*');
    return observacao;
  },

  async findByIdeiaId(ideiaId: number): Promise<Observacao[]> {
    return db<Observacao>(TABLE).where({ ideia_id: ideiaId }).orderBy('id', 'asc');
  },

  /** Observações do detalhe, com nome do responsável via join em `usuarios`. */
  async findByIdeiaIdComNomes(ideiaId: number): Promise<ObservacaoComNome[]> {
    return db(`${TABLE} as o`)
      .leftJoin('usuarios as avaliador', 'avaliador.re', 'o.re_responsavel_avaliacao')
      .where('o.ideia_id', ideiaId)
      .select('o.*', 'avaliador.nome as re_responsavel_avaliacao_nome')
      .orderBy('o.id', 'asc');
  },
};
