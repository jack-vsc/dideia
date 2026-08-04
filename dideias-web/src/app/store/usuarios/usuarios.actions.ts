import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Usuario } from '../../core/models';

export const UsuariosActions = createActionGroup({
  source: 'Usuarios',
  events: {
    'Load Usuarios': emptyProps(),
    'Load Usuarios Success': props<{ usuarios: Usuario[] }>(),
    'Load Usuarios Failure': props<{ error: string }>(),

    'Create Usuario': props<{ re: string; nome: string }>(),
    'Create Usuario Success': props<{ usuario: Usuario }>(),
    'Create Usuario Failure': props<{ error: string }>(),
  },
});
