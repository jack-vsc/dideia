import { IdeiaDetalhada, IdeiaResumo } from '../../core/models';

export interface IdeiasState {
  /** Lista resumida exibida na tela principal (GET /ideias). */
  ideias: IdeiaResumo[];
  /** Ideia aberta em detalhe, com observações (GET /ideias/:id). */
  ideiaSelecionada: IdeiaDetalhada | null;
  loading: boolean;
  error: string | null;
}

export const initialIdeiasState: IdeiasState = {
  ideias: [],
  ideiaSelecionada: null,
  loading: false,
  error: null,
};
