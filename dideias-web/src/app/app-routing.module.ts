import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppLayoutComponent } from './core/layout/app-layout.component';

/**
 * Rotas raiz da aplicação.
 * O shell (AppLayoutComponent) é eager; a feature de ideias é lazy.
 */
export const routes: Routes = [
  {
    path: '',
    component: AppLayoutComponent,
    children: [
      // '' -> listagem (via redirect para o feature module)
      { path: '', pathMatch: 'full', redirectTo: 'ideias' },
      {
        path: 'ideias',
        loadChildren: () =>
          import('./features/ideias/ideias.module').then((m) => m.IdeiasModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
