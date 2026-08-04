/**
 * Prefixo fixo do RE (não digitável).
 * Usar com ngx-mask: [prefix]="RE_PREFIX" [mask]="RE_MASK".
 *
 * Não usar a máscara monólito "RE000000": no ngx-mask, caracteres que
 * não estão em `specialCharacters` nem em `patterns` não se comportam
 * como literais confiáveis — o campo acaba bloqueando a digitação.
 */
export const RE_PREFIX = 'RE';

/** Parte digitável: 6 dígitos obrigatórios (ex.: digitando 123456 → RE123456). */
export const RE_MASK = '000000';
