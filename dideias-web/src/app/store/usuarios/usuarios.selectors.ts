import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UsuariosState } from './usuarios.state';

/** Opção do SeletorRe: valor = RE; label = "RE - Nome". */
export interface OpcaoSeletorRe {
  re: string;
  nome: string;
  label: string;
}

/** Slice 'usuarios' registrado em rootReducers (store/index.ts). */
export const selectUsuariosState = createFeatureSelector<UsuariosState>('usuarios');

export const selectAllUsuarios = createSelector(selectUsuariosState, (state) => state.usuarios);

export const selectOpcoesSeletorRe = createSelector(selectAllUsuarios, (usuarios): OpcaoSeletorRe[] =>
  usuarios.map((u) => ({
    re: u.re,
    nome: u.nome,
    label: u.nome?.trim() ? `${u.re} - ${u.nome.trim()}` : u.re,
  })),
);

export const selectUsuariosLoaded = createSelector(selectUsuariosState, (state) => state.loaded);

export const selectLoading = createSelector(selectUsuariosState, (state) => state.loading);

export const selectError = createSelector(selectUsuariosState, (state) => state.error);
