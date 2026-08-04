import { Type } from '@angular/core';
import { ActionReducerMap } from '@ngrx/store';
import { IdeiasEffects } from './ideias/ideias.effects';
import { ideiasReducer } from './ideias/ideias.reducer';
import { IdeiasState } from './ideias/ideias.state';
import { UsuariosEffects } from './usuarios/usuarios.effects';
import { usuariosReducer } from './usuarios/usuarios.reducer';
import { UsuariosState } from './usuarios/usuarios.state';

/**
 * Configuração raiz do NgRx.
 * Cada feature registra aqui seu slice de estado, reducer e effects.
 */
export interface AppState {
  ideias: IdeiasState;
  usuarios: UsuariosState;
}

export const rootReducers: ActionReducerMap<AppState> = {
  ideias: ideiasReducer,
  usuarios: usuariosReducer,
};

export const rootEffects: Type<unknown>[] = [IdeiasEffects, UsuariosEffects];
