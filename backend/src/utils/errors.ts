export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public readonly issues?: unknown,
  ) {
    super(message, 400);
  }
}

export class IdeiaNaoEncontradaError extends AppError {
  constructor(id: number) {
    super(`Ideia ${id} não encontrada`, 404);
  }
}

export class ClassificacaoNaoEncontradaError extends AppError {
  constructor(id: number) {
    super(`Ideia ${id} ainda não foi classificada`, 404);
  }
}

export class IdeiaJaClassificadaError extends AppError {
  constructor(id: number) {
    super(`Ideia ${id} já foi classificada e não pode mais ser alterada`, 409);
  }
}

export class RECodigoInvalidoError extends AppError {
  constructor(re?: string) {
    super(
      re
        ? `RE inválido: "${re}". Esperado o formato RE seguido de 6 dígitos (ex: RE000123)`
        : 'RE inválido. Esperado o formato RE seguido de 6 dígitos (ex: RE000123)',
      400,
    );
  }
}

export class REJaExisteError extends AppError {
  constructor(re: string) {
    super(`RE ${re} já está cadastrado`, 409);
  }
}

export class REInexistenteError extends AppError {
  constructor(re: string) {
    super(`RE ${re} não encontrado. Cadastre o usuário antes de utilizá-lo.`, 404);
  }
}
