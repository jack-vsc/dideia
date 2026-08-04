import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IDEIAS_ROUTES } from './ideias.routes';

/**
 * Feature module de ideias, carregado via lazy loading (loadChildren).
 * As rotas usam loadComponent para cada tela (standalone).
 */
@NgModule({
  imports: [RouterModule.forChild(IDEIAS_ROUTES)],
})
export class IdeiasModule {}
