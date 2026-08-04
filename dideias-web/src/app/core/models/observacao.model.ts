/**
 * Observação como retornada pela API (datas são strings ISO no JSON).
 * No detalhe da ideia (GET /ideias/:id), inclui `re_responsavel_avaliacao_nome`.
 */
export interface Observacao {
  id: number;
  ideia_id: number;
  data_observacao: string;
  observacao: string;
  re_responsavel_avaliacao: string;
  /** Presente no detalhe (join em usuarios); pode faltar em respostas de POST. */
  re_responsavel_avaliacao_nome?: string;
  created_at: string;
}

/** Body do POST /ideias/:id/observacoes (`data_observacao` é definida pelo servidor). */
export interface NovaObservacaoPayload {
  observacao: string;
  re_responsavel_avaliacao: string;
}
