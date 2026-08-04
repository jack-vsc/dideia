import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AtualizarIdeiaPayload,
  ClassificarIdeiaPayload,
  Ideia,
  IdeiaDetalhada,
  IdeiaResumo,
  NovaIdeiaPayload,
  NovaObservacaoPayload,
  Observacao,
} from '../../core/models';

export const IdeiasActions = createActionGroup({
  source: 'Ideias',
  events: {
    'Load Ideias': emptyProps(),
    'Load Ideias Success': props<{ ideias: IdeiaResumo[] }>(),
    'Load Ideias Failure': props<{ error: string }>(),

    'Load Ideia': props<{ id: number }>(),
    'Load Ideia Success': props<{ ideia: IdeiaDetalhada }>(),
    'Load Ideia Failure': props<{ error: string }>(),

    'Create Ideia': props<{ payload: NovaIdeiaPayload }>(),
    'Create Ideia Success': props<{ ideia: Ideia }>(),
    'Create Ideia Failure': props<{ error: string }>(),

    'Update Ideia': props<{ id: number; payload: AtualizarIdeiaPayload }>(),
    'Update Ideia Success': props<{ ideia: Ideia }>(),
    'Update Ideia Failure': props<{ error: string }>(),

    'Add Observacao': props<{ id: number; payload: NovaObservacaoPayload }>(),
    'Add Observacao Success': props<{ observacao: Observacao }>(),
    'Add Observacao Failure': props<{ error: string }>(),

    'Classificar Ideia': props<{ id: number; payload: ClassificarIdeiaPayload }>(),
    'Classificar Ideia Success': props<{ ideia: Ideia }>(),
    'Classificar Ideia Failure': props<{ error: string }>(),
  },
});
