import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';

/**
 * Spec OpenAPI gerada a partir de src/docs/openapi.yaml.
 * Em runtime (__dirname) aponta para dist/docs após o build copiar o YAML.
 */
const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'D+Ideias API',
      version: '1.0.0',
      description: [
        'API REST do D+Ideias para gestão de ideias de melhoria.',
        '',
        '**Usuários (RE):** cadastre REs via `POST /api/usuarios` (formato `RE` + 6 dígitos)',
        'antes de usá-los em ideias, observações ou classificação. RE inexistente → **404**.',
        '',
        '**Regra de negócio central:** quando `resultado_classificacao` não é nulo,',
        'a ideia fica imutável — update, novas observações e reclassificação retornam **409**.',
      ].join('\n'),
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Ambiente local',
      },
    ],
  },
  apis: [path.join(__dirname, '../docs/openapi.yaml')],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
