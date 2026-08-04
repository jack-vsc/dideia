import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { IdeiaApiService } from '../../core/services/ideia-api.service';
import { IdeiasActions } from './ideias.actions';

function mensagemDeErro(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiMessage = (error.error as { message?: string } | null)?.message;
    return apiMessage ?? error.message;
  }
  return error instanceof Error ? error.message : 'Erro inesperado';
}

@Injectable()
export class IdeiasEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(IdeiaApiService);

  loadIdeias$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.loadIdeias),
      switchMap(() =>
        this.api.listarIdeias().pipe(
          map((ideias) => IdeiasActions.loadIdeiasSuccess({ ideias })),
          catchError((error) =>
            of(IdeiasActions.loadIdeiasFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  loadIdeia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.loadIdeia),
      switchMap(({ id }) =>
        this.api.buscarIdeia(id).pipe(
          map((ideia) => IdeiasActions.loadIdeiaSuccess({ ideia })),
          catchError((error) =>
            of(IdeiasActions.loadIdeiaFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  createIdeia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.createIdeia),
      concatMap(({ payload }) =>
        this.api.criarIdeia(payload).pipe(
          map((ideia) => IdeiasActions.createIdeiaSuccess({ ideia })),
          catchError((error) =>
            of(IdeiasActions.createIdeiaFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  updateIdeia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.updateIdeia),
      concatMap(({ id, payload }) =>
        this.api.atualizarIdeia(id, payload).pipe(
          map((ideia) => IdeiasActions.updateIdeiaSuccess({ ideia })),
          catchError((error) =>
            of(IdeiasActions.updateIdeiaFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  addObservacao$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.addObservacao),
      concatMap(({ id, payload }) =>
        this.api.registrarObservacao(id, payload).pipe(
          map((observacao) => IdeiasActions.addObservacaoSuccess({ observacao })),
          catchError((error) =>
            of(IdeiasActions.addObservacaoFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );

  classificarIdeia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IdeiasActions.classificarIdeia),
      concatMap(({ id, payload }) =>
        this.api.classificarIdeia(id, payload).pipe(
          map((ideia) => IdeiasActions.classificarIdeiaSuccess({ ideia })),
          catchError((error) =>
            of(IdeiasActions.classificarIdeiaFailure({ error: mensagemDeErro(error) })),
          ),
        ),
      ),
    ),
  );
}
