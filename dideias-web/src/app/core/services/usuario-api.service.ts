import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../models';
import { ApiService } from './api.service';

/** Cliente tipado dos endpoints /usuarios da dideias-api. */
@Injectable({ providedIn: 'root' })
export class UsuarioApiService {
  private readonly api = inject(ApiService);

  listarUsuarios(): Observable<Usuario[]> {
    return this.api.get<Usuario[]>('/usuarios');
  }

  criarUsuario(payload: Pick<Usuario, 're' | 'nome'>): Observable<Usuario> {
    return this.api.post<Usuario>('/usuarios', payload);
  }
}
