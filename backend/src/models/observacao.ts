export interface Observacao {
  id: number;
  ideia_id: number;
  data_observacao: Date;
  observacao: string;
  re_responsavel_avaliacao: string;
  created_at: Date;
}

/** Observação no detalhe da ideia, com nome do avaliador (join em `usuarios`). */
export interface ObservacaoComNome extends Observacao {
  re_responsavel_avaliacao_nome: string;
}

export type CreateObservacaoData = Pick<
  Observacao,
  'ideia_id' | 'data_observacao' | 'observacao' | 're_responsavel_avaliacao'
>;
