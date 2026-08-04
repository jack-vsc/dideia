import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ToolbarModule } from 'primeng/toolbar';

/**
 * Shell da aplicação: toolbar fixa no topo e conteúdo roteado abaixo.
 * Importa só o ToolbarModule (e não o SharedModule) para não puxar
 * todo o PrimeNG para o bundle inicial — o layout é carregado eagerly.
 */
@Component({
  selector: 'app-layout',
  imports: [ToolbarModule, RouterOutlet, RouterLink],
  templateUrl: './app-layout.component.html',
})
export class AppLayoutComponent {}
