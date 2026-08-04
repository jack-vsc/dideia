import { createReducer, on } from '@ngrx/store';
import { Ideia, IdeiaResumo } from '../../core/models';
import { IdeiasActions } from './ideias.actions';
import { IdeiasState, initialIdeiasState } from './ideias.state';

function paraResumo(ideia: Ideia): IdeiaResumo {
  return {
    id: ideia.id,
    re_autor: ideia.re_autor,
    data_registro: ideia.data_registro,
    status: ideia.resultado_classificacao ?? 'Em avaliação',
  };
}

/** Aplica os campos atualizados na ideia selecionada, preservando as observações. */
function mesclarSelecionada(state: IdeiasState, ideia: Ideia): IdeiasState {
  if (state.ideiaSelecionada?.id !== ideia.id) {
    return state;
  }
  return {
    ...state,
    ideiaSelecionada: { ...state.ideiaSelecionada, ...ideia },
  };
}

const carregando = (state: IdeiasState): IdeiasState => ({
  ...state,
  loading: true,
  error: null,
});

const comErro = (state: IdeiasState, { error }: { error: string }): IdeiasState => ({
  ...state,
  loading: false,
  error,
});

export const ideiasReducer = createReducer(
  initialIdeiasState,

  on(
    IdeiasActions.loadIdeias,
    IdeiasActions.loadIdeia,
    IdeiasActions.createIdeia,
    IdeiasActions.updateIdeia,
    IdeiasActions.addObservacao,
    IdeiasActions.classificarIdeia,
    carregando,
  ),

  on(
    IdeiasActions.loadIdeiasFailure,
    IdeiasActions.loadIdeiaFailure,
    IdeiasActions.createIdeiaFailure,
    IdeiasActions.updateIdeiaFailure,
    IdeiasActions.addObservacaoFailure,
    IdeiasActions.classificarIdeiaFailure,
    comErro,
  ),

  on(IdeiasActions.loadIdeiasSuccess, (state, { ideias }) => ({
    ...state,
    ideias,
    loading: false,
  })),

  on(IdeiasActions.loadIdeiaSuccess, (state, { ideia }) => ({
    ...state,
    ideiaSelecionada: ideia,
    loading: false,
  })),

  on(IdeiasActions.createIdeiaSuccess, (state, { ideia }) => ({
    ...state,
    ideias: [...state.ideias, paraResumo(ideia)],
    loading: false,
  })),

  on(IdeiasActions.updateIdeiaSuccess, (state, { ideia }) => ({
    ...mesclarSelecionada(state, ideia),
    loading: false,
  })),

  on(IdeiasActions.addObservacaoSuccess, (state, { observacao }) => {
    const selecionada =
      state.ideiaSelecionada?.id === observacao.ideia_id
        ? {
            ...state.ideiaSelecionada,
            observacoes: [...state.ideiaSelecionada.observacoes, observacao],
          }
        : state.ideiaSelecionada;
    return { ...state, ideiaSelecionada: selecionada, loading: false };
  }),

  on(IdeiasActions.classificarIdeiaSuccess, (state, { ideia }) => ({
    ...mesclarSelecionada(state, ideia),
    ideias: state.ideias.map((resumo) => (resumo.id === ideia.id ? paraResumo(ideia) : resumo)),
    loading: false,
  })),
);
