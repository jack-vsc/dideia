import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { UsuarioApiService } from '../../core/services/usuario-api.service';
import { UsuariosActions } from './usuarios.actions';

function mensagemDeErro(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiMessage = (error.error as { message?: string } | null)?.message;
    return apiMessage ?? error.message;
  }
  return error instanceof Error ? error.message : 'Erro inesperado';
}

@Injectable()
export class UsuariosEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(UsuarioApiService);

  loadUsuarios$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsuariosActions.loadUsuarios),
      switchMap(() =>
        this.api.listarUsuarios().pipe(
          map((usuarios) => UsuariosActions.loadUsuariosSuccess({ usuarios })),
          catchError((error) =>
            of(UsuariosActions.loadUsuariosFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  createUsuario$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsuariosActions.createUsuario),
      concatMap(({ re, nome }) =>
        this.api.criarUsuario({ re, nome }).pipe(
          map((usuario) => UsuariosActions.createUsuarioSuccess({ usuario })),
          catchError((error) =>
            of(UsuariosActions.createUsuarioFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );
}
