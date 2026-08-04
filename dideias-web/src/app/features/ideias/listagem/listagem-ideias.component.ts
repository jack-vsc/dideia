import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { IdeiaResumo } from '../../../core/models';
import { severidadeDoStatus } from '../../../core/utils/status-tag';
import { SharedModule } from '../../../shared/shared.module';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import {
  selectAllIdeias,
  selectLoading,
} from '../../../store/ideias/ideias.selectors';

@Component({
  selector: 'app-listagem-ideias',
  imports: [SharedModule],
  templateUrl: './listagem-ideias.component.html',
})
export class ListagemIdeiasComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly ideias$: Observable<IdeiaResumo[]> = this.store.select(selectAllIdeias);
  readonly loading$: Observable<boolean> = this.store.select(selectLoading);
  readonly severidadeDoStatus = severidadeDoStatus;

  ngOnInit(): void {
    this.store.dispatch(IdeiasActions.loadIdeias());
  }

  abrirIdeia(id: number): void {
    this.router.navigate(['/ideias', id]);
  }

  novaIdeia(): void {
    this.router.navigate(['/ideias', 'nova']);
  }
}
