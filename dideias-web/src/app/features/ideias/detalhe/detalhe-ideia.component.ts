import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { IdeiaDetalhada, ResultadoClassificacao } from '../../../core/models';
import { formatarReComNome } from '../../../core/utils/formatar-re';
import { severidadeDoStatus } from '../../../core/utils/status-tag';
import { SharedModule } from '../../../shared/shared.module';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import {
  selectIdeiaSelecionada,
  selectLoading,
} from '../../../store/ideias/ideias.selectors';
import { ClassificarIdeiaComponent } from './classificar-ideia/classificar-ideia.component';
import { RegistrarObservacaoComponent } from './registrar-observacao/registrar-observacao.component';

@Component({
  selector: 'app-detalhe-ideia',
  imports: [SharedModule, RegistrarObservacaoComponent, ClassificarIdeiaComponent],
  templateUrl: './detalhe-ideia.component.html',
})
export class DetalheIdeiaComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly ideia$: Observable<IdeiaDetalhada | null> = this.store.select(selectIdeiaSelecionada);
  readonly loading$: Observable<boolean> = this.store.select(selectLoading);
  readonly severidadeDoStatus = severidadeDoStatus;
  readonly formatarReComNome = formatarReComNome;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.store.dispatch(IdeiasActions.loadIdeia({ id }));
  }

  voltar(): void {
    this.router.navigate(['/ideias']);
  }

  editar(id: number): void {
    this.router.navigate(['/ideias', id, 'editar']);
  }

  statusDaIdeia(ideia: IdeiaDetalhada): ResultadoClassificacao | 'Em avaliação' {
    return ideia.resultado_classificacao ?? 'Em avaliação';
  }
}
