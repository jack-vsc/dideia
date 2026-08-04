import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AtualizarIdeiaPayload,
  ClassificacaoIdeia,
  ClassificarIdeiaPayload,
  Ideia,
  IdeiaDetalhada,
  IdeiaResumo,
  NovaIdeiaPayload,
  NovaObservacaoPayload,
  Observacao,
} from '../models';
import { ApiService } from './api.service';

/** Cliente tipado dos endpoints /ideias da dideias-api. */
@Injectable({ providedIn: 'root' })
export class IdeiaApiService {
  private readonly api = inject(ApiService);

  listarIdeias(): Observable<IdeiaResumo[]> {
    return this.api.get<IdeiaResumo[]>('/ideias');
  }

  buscarIdeia(id: number): Observable<IdeiaDetalhada> {
    return this.api.get<IdeiaDetalhada>(`/ideias/${id}`);
  }

  criarIdeia(payload: NovaIdeiaPayload): Observable<Ideia> {
    return this.api.post<Ideia>('/ideias', payload);
  }

  atualizarIdeia(id: number, payload: AtualizarIdeiaPayload): Observable<Ideia> {
    return this.api.put<Ideia>(`/ideias/${id}`, payload);
  }

  registrarObservacao(id: number, payload: NovaObservacaoPayload): Observable<Observacao> {
    return this.api.post<Observacao>(`/ideias/${id}/observacoes`, payload);
  }

  listarObservacoes(id: number): Observable<Observacao[]> {
    return this.api.get<Observacao[]>(`/ideias/${id}/observacoes`);
  }

  classificarIdeia(id: number, payload: ClassificarIdeiaPayload): Observable<Ideia> {
    return this.api.post<Ideia>(`/ideias/${id}/classificacao`, payload);
  }

  buscarClassificacao(id: number): Observable<ClassificacaoIdeia> {
    return this.api.get<ClassificacaoIdeia>(`/ideias/${id}/classificacao`);
  }
}
