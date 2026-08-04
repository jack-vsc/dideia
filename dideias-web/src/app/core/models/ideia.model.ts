import { Observacao } from './observacao.model';

export type ResultadoClassificacao = 'Cancelada' | 'Implantada';

/**
 * Ideia como retornada pela API (datas são strings ISO no JSON).
 * Espelha a tabela `ideias` do backend.
 */
export interface Ideia {
  id: number;
  re_autor: string;
  o_que_pode_ser_melhorado: string;
  como_e_feito_hoje: string;
  como_pode_ser_melhorado: string;
  qual_beneficio: string;
  data_registro: string;
  data_classificacao: string | null;
  resultado_classificacao: ResultadoClassificacao | null;
  parecer: string | null;
  re_responsavel_classificacao: string | null;
  created_at: string;
  updated_at: string;
}

/** Item do GET /ideias — resumo com status derivado pelo backend. */
export interface IdeiaResumo {
  id: number;
  re_autor: string;
  data_registro: string;
  status: ResultadoClassificacao | 'Em avaliação';
}

/** Resposta do GET /ideias/:id — ideia completa com observações e nomes dos REs. */
export interface IdeiaDetalhada extends Ideia {
  re_autor_nome: string;
  re_responsavel_classificacao_nome: string | null;
  observacoes: Observacao[];
}

/** Resposta do GET /ideias/:id/classificacao. */
export interface ClassificacaoIdeia {
  data_classificacao: string | null;
  resultado_classificacao: ResultadoClassificacao;
  parecer: string | null;
  re_responsavel_classificacao: string | null;
}

/** Body do POST /ideias (data_registro é opcional; o backend assume a data atual). */
export interface NovaIdeiaPayload {
  re_autor: string;
  o_que_pode_ser_melhorado: string;
  como_e_feito_hoje: string;
  como_pode_ser_melhorado: string;
  qual_beneficio: string;
  data_registro?: string;
}

/** Body do PUT /ideias/:id — apenas os campos editáveis, ao menos um. */
export interface AtualizarIdeiaPayload {
  o_que_pode_ser_melhorado?: string;
  como_e_feito_hoje?: string;
  como_pode_ser_melhorado?: string;
  qual_beneficio?: string;
}

/** Body do POST /ideias/:id/classificacao (data_classificacao é definida pelo servidor). */
export interface ClassificarIdeiaPayload {
  resultado_classificacao: ResultadoClassificacao;
  parecer: string;
  re_responsavel_classificacao: string;
}
