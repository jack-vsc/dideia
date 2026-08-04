-- =============================================================================
-- Schema do banco de dados "dideias" (PostgreSQL)
-- Equivalente às migrations Knex do backend (backend/src/migrations/),
-- executável diretamente via psql, sem dependência do Knex:
--
--   psql -U postgres -d dideias -f schema.sql
--
-- Ordem equivalente às migrations Knex:
--   ideias → observacoes → usuarios → FKs das colunas de RE →
--   (estado final já inclui `usuarios.nome` e TIMESTAMPTZ em
--    data_observacao / data_classificacao).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabela: ideias
-- O "número identificador único e sequencial" da ideia é o próprio id
-- (SERIAL), exibido no frontend como "Ideia {id}".
-- -----------------------------------------------------------------------------
CREATE TABLE ideias (
    id                            SERIAL PRIMARY KEY,
    re_autor                      VARCHAR(255) NOT NULL,
    o_que_pode_ser_melhorado      TEXT NOT NULL,
    como_e_feito_hoje             TEXT NOT NULL,
    como_pode_ser_melhorado       TEXT NOT NULL,
    qual_beneficio                TEXT NOT NULL,
    data_registro                 DATE NOT NULL,

    -- Campos de classificação: permanecem nulos até a ideia ser classificada.
    -- Quando resultado_classificacao é preenchido, a ideia fica imutável
    -- (regra garantida na camada de serviço do backend).
    data_classificacao            TIMESTAMPTZ,
    resultado_classificacao       VARCHAR(255),
    parecer                       TEXT,
    re_responsavel_classificacao  VARCHAR(255),

    created_at                    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT ideias_resultado_classificacao_check
        CHECK (resultado_classificacao IN ('Cancelada', 'Implantada'))
);

-- -----------------------------------------------------------------------------
-- Tabela: observacoes
-- Observações registradas pelo avaliador enquanto a ideia está em avaliação.
-- -----------------------------------------------------------------------------
CREATE TABLE observacoes (
    id                        SERIAL PRIMARY KEY,
    ideia_id                  INTEGER NOT NULL,
    data_observacao           TIMESTAMPTZ NOT NULL,
    observacao                TEXT NOT NULL,
    re_responsavel_avaliacao  VARCHAR(255) NOT NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT observacoes_ideia_id_foreign
        FOREIGN KEY (ideia_id) REFERENCES ideias (id) ON DELETE CASCADE
);

-- -----------------------------------------------------------------------------
-- Tabela: usuarios
-- Cadastro de REs (PK string no formato RE + 6 dígitos).
-- Deve existir antes das FKs nas colunas de RE de ideias/observacoes.
-- -----------------------------------------------------------------------------
CREATE TABLE usuarios (
    re          VARCHAR(255) PRIMARY KEY,
    nome        VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT usuarios_re_formato_check
        CHECK (re ~ '^RE[0-9]{6}$')
);

-- FKs das colunas de RE → usuarios.re
ALTER TABLE ideias
    ADD CONSTRAINT ideias_re_autor_fkey
        FOREIGN KEY (re_autor) REFERENCES usuarios (re);

ALTER TABLE ideias
    ADD CONSTRAINT ideias_re_responsavel_classificacao_fkey
        FOREIGN KEY (re_responsavel_classificacao) REFERENCES usuarios (re);

ALTER TABLE observacoes
    ADD CONSTRAINT observacoes_re_responsavel_avaliacao_fkey
        FOREIGN KEY (re_responsavel_avaliacao) REFERENCES usuarios (re);
