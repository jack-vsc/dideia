/**
 * Usuário cadastrado (RE), espelhando a tabela `usuarios`.
 */
export interface Usuario {
  re: string;
  nome: string;
  created_at: Date;
}

export type CreateUsuarioData = Pick<Usuario, 're' | 'nome'>;
