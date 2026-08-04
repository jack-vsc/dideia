import { Usuario } from '../../core/models';

export interface UsuariosState {
  /** Lista de usuários cadastrados (GET /usuarios). */
  usuarios: Usuario[];
  /** True após o primeiro loadUsuarios concluir (sucesso ou erro). */
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

export const initialUsuariosState: UsuariosState = {
  usuarios: [],
  loaded: false,
  loading: false,
  error: null,
};
