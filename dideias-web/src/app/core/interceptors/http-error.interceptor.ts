import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';

/** Corpo de erro padronizado da dideias-api: { error, message, issues? } */
interface ApiErrorBody {
  error?: string;
  message?: string;
}

function mensagemAmigavel(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  }

  const apiMessage = (error.error as ApiErrorBody | null)?.message;

  switch (error.status) {
    case 400:
      return apiMessage ?? 'Os dados enviados são inválidos. Revise o formulário.';
    case 404:
      return apiMessage ?? 'O registro solicitado não foi encontrado.';
    case 409:
      return apiMessage ?? 'A operação não é permitida no estado atual do registro.';
    default:
      return 'Ocorreu um erro inesperado no servidor. Tente novamente em instantes.';
  }
}

/**
 * Intercepta erros de API e exibe uma mensagem amigável via toast do PrimeNG.
 * O erro original é propagado para que effects/componentes também possam reagir.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: mensagemAmigavel(error),
        life: 5000,
      });
      return throwError(() => error);
    }),
  );
};
