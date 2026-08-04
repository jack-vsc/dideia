import { createReducer, on } from '@ngrx/store';
import { UsuariosActions } from './usuarios.actions';
import { UsuariosState, initialUsuariosState } from './usuarios.state';

const carregando = (state: UsuariosState): UsuariosState => ({
  ...state,
  loading: true,
  error: null,
});

const comErro = (state: UsuariosState, { error }: { error: string }): UsuariosState => ({
  ...state,
  loading: false,
  error,
});

export const usuariosReducer = createReducer(
  initialUsuariosState,

  on(UsuariosActions.loadUsuarios, UsuariosActions.createUsuario, carregando),

  on(UsuariosActions.createUsuarioFailure, comErro),

  on(UsuariosActions.loadUsuariosFailure, (state, { error }) => ({
    ...state,
    loading: false,
    loaded: true,
    error,
  })),

  on(UsuariosActions.loadUsuariosSuccess, (state, { usuarios }) => ({
    ...state,
    usuarios,
    loading: false,
    loaded: true,
  })),

  on(UsuariosActions.createUsuarioSuccess, (state, { usuario }) => {
    const semDuplicata = state.usuarios.filter((u) => u.re !== usuario.re);
    return {
      ...state,
      usuarios: [...semDuplicata, usuario],
      loading: false,
    };
  }),
);
