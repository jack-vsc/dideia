import { createFeatureSelector, createSelector } from '@ngrx/store';
import { IdeiasState } from './ideias.state';

/** Slice 'ideias' registrado em rootReducers (store/index.ts). */
export const selectIdeiasState = createFeatureSelector<IdeiasState>('ideias');

export const selectAllIdeias = createSelector(selectIdeiasState, (state) => state.ideias);

export const selectIdeiaSelecionada = createSelector(
  selectIdeiasState,
  (state) => state.ideiaSelecionada,
);

export const selectLoading = createSelector(selectIdeiasState, (state) => state.loading);

export const selectError = createSelector(selectIdeiasState, (state) => state.error);
