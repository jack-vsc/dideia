import { Routes } from '@angular/router';

/** Rotas da feature de ideias, carregadas via lazy loading (loadChildren). */
export const IDEIAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./listagem/listagem-ideias.component').then((m) => m.ListagemIdeiasComponent),
  },
  {
    // Precisa vir antes de ':id' para 'nova' não casar como :id.
    path: 'nova',
    loadComponent: () =>
      import('./nova/nova-ideia.component').then((m) => m.NovaIdeiaComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./detalhe/detalhe-ideia.component').then((m) => m.DetalheIdeiaComponent),
  },
  {
    path: ':id/editar',
    loadComponent: () =>
      import('./editar/atualizar-ideia.component').then((m) => m.AtualizarIdeiaComponent),
  },
];
