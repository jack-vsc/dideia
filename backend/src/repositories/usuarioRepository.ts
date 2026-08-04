import { db } from '../config/database';
import { CreateUsuarioData, Usuario } from '../models/usuario';

const TABLE = 'usuarios';

export const usuarioRepository = {
  async findAll(): Promise<Usuario[]> {
    return db<Usuario>(TABLE).select('*').orderBy('re', 'asc');
  },

  async findByRe(re: string): Promise<Usuario | undefined> {
    return db<Usuario>(TABLE).where({ re }).first();
  },

  async create(data: CreateUsuarioData): Promise<Usuario> {
    const [usuario] = await db<Usuario>(TABLE).insert(data).returning('*');
    return usuario;
  },
};
