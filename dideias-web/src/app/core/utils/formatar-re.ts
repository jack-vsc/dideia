/**
 * Formata RE com nome do colaborador para exibição.
 * Se o nome estiver vazio/null, devolve só o RE.
 */
export function formatarReComNome(
  re: string | null | undefined,
  nome: string | null | undefined,
): string {
  if (!re) {
    return '';
  }
  const nomeTrim = nome?.trim();
  return nomeTrim ? `${re} - ${nomeTrim}` : re;
}
