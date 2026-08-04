import { ResultadoClassificacao } from '../models';

/** Severidades do p-tag alinhadas ao status da ideia. */
export type StatusTagSeverity = 'secondary' | 'danger' | 'success';

export type StatusIdeia = ResultadoClassificacao | 'Em avaliação';

/** Cinza = Em avaliação · Vermelho = Cancelada · Verde = Implantada */
export function severidadeDoStatus(
  status: StatusIdeia | ResultadoClassificacao | null | undefined,
): StatusTagSeverity {
  switch (status) {
    case 'Implantada':
      return 'success';
    case 'Cancelada':
      return 'danger';
    default:
      return 'secondary';
  }
}
