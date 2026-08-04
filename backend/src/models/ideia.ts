export type ResultadoClassificacao = 'Cancelada' | 'Implantada';

export interface Ideia {
  id: number;
  re_autor: string;
  o_que_pode_ser_melhorado: string;
  como_e_feito_hoje: string;
  como_pode_ser_melhorado: string;
  qual_beneficio: string;
  data_registro: Date;
  data_classificacao: Date | null;
  resultado_classificacao: ResultadoClassificacao | null;
  parecer: string | null;
  re_responsavel_classificacao: string | null;
  created_at: Date;
  updated_at: Date;
}

/** Ideia no detalhe (GET /ideias/:id), com nomes vindos do join em `usuarios`. */
export interface IdeiaComNomes extends Ideia {
  re_autor_nome: string;
  /** null quando a ideia ainda não foi classificada. */
  re_responsavel_classificacao_nome: string | null;
}

export type CreateIdeiaData = Pick<
  Ideia,
  | 're_autor'
  | 'o_que_pode_ser_melhorado'
  | 'como_e_feito_hoje'
  | 'como_pode_ser_melhorado'
  | 'qual_beneficio'
  | 'data_registro'
>;

export type UpdateIdeiaData = Partial<
  Pick<
    Ideia,
    'o_que_pode_ser_melhorado' | 'como_e_feito_hoje' | 'como_pode_ser_melhorado' | 'qual_beneficio'
  >
>;

export interface ClassifyIdeiaData {
  data_classificacao: Date;
  resultado_classificacao: ResultadoClassificacao;
  parecer: string;
  re_responsavel_classificacao: string;
}
