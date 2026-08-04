import { db } from '../config/database';
import { ClassifyIdeiaData, CreateIdeiaData, Ideia, IdeiaComNomes, UpdateIdeiaData } from '../models/ideia';

const TABLE = 'ideias';

export const ideiaRepository = {
  async create(data: CreateIdeiaData): Promise<Ideia> {
    const [ideia] = await db<Ideia>(TABLE).insert(data).returning('*');
    return ideia;
  },

  async findAll(): Promise<Ideia[]> {
    return db<Ideia>(TABLE).select('*').orderBy('id', 'asc');
  },

  async findById(id: number): Promise<Ideia | undefined> {
    return db<Ideia>(TABLE).where({ id }).first();
  },

  /** Detalhe: ideia + nomes dos REs via join em `usuarios`. */
  async findByIdComNomes(id: number): Promise<IdeiaComNomes | undefined> {
    return db(`${TABLE} as i`)
      .leftJoin('usuarios as autor', 'autor.re', 'i.re_autor')
      .leftJoin('usuarios as classificador', 'classificador.re', 'i.re_responsavel_classificacao')
      .where('i.id', id)
      .select(
        'i.*',
        'autor.nome as re_autor_nome',
        'classificador.nome as re_responsavel_classificacao_nome',
      )
      .first();
  },

  async update(id: number, data: UpdateIdeiaData): Promise<Ideia | undefined> {
    const [ideia] = await db<Ideia>(TABLE)
      .where({ id })
      .update({ ...data, updated_at: db.fn.now() })
      .returning('*');
    return ideia;
  },

  async classify(id: number, data: ClassifyIdeiaData): Promise<Ideia | undefined> {
    const [ideia] = await db<Ideia>(TABLE)
      .where({ id })
      .update({ ...data, updated_at: db.fn.now() })
      .returning('*');
    return ideia;
  },
};
