import { Component, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { IdeiaDetalhada } from '../../../core/models';
import { SharedModule } from '../../../shared/shared.module';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import {
  selectIdeiaSelecionada,
  selectLoading,
} from '../../../store/ideias/ideias.selectors';

@Component({
  selector: 'app-atualizar-ideia',
  imports: [SharedModule],
  templateUrl: './atualizar-ideia.component.html',
})
export class AtualizarIdeiaComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly messageService = inject(MessageService);

  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  readonly ideia$: Observable<IdeiaDetalhada | null> = this.store.select(selectIdeiaSelecionada);
  readonly loading$: Observable<boolean> = this.store.select(selectLoading);

  readonly form = this.fb.group({
    o_que_pode_ser_melhorado: ['', Validators.required],
    como_e_feito_hoje: ['', Validators.required],
    como_pode_ser_melhorado: ['', Validators.required],
    qual_beneficio: ['', Validators.required],
  });

  constructor() {
    this.ideia$.pipe(takeUntilDestroyed()).subscribe((ideia) => {
      if (!ideia || ideia.id !== this.id) {
        return;
      }
      if (ideia.resultado_classificacao !== null) {
        // Regra de negócio: ideia classificada é imutável.
        this.messageService.add({
          severity: 'warn',
          summary: 'Edição não permitida',
          detail: `A Ideia ${ideia.id} já foi classificada e não pode mais ser editada.`,
        });
        this.router.navigate(['/ideias', this.id]);
        return;
      }
      this.form.patchValue({
        o_que_pode_ser_melhorado: ideia.o_que_pode_ser_melhorado,
        como_e_feito_hoje: ideia.como_e_feito_hoje,
        como_pode_ser_melhorado: ideia.como_pode_ser_melhorado,
        qual_beneficio: ideia.qual_beneficio,
      });
    });

    this.actions$
      .pipe(ofType(IdeiasActions.updateIdeiaSuccess), takeUntilDestroyed())
      .subscribe(({ ideia }) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Ideia atualizada',
          detail: `Ideia ${ideia.id} atualizada com sucesso.`,
        });
        this.router.navigate(['/ideias', this.id]);
      });
  }

  ngOnInit(): void {
    this.store.dispatch(IdeiasActions.loadIdeia({ id: this.id }));
  }

  campoInvalido(nome: keyof typeof this.form.controls): boolean {
    const controle = this.form.controls[nome];
    return controle.invalid && (controle.touched || controle.dirty);
  }

  cancelar(): void {
    this.router.navigate(['/ideias', this.id]);
  }

  submeter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.dispatch(
      IdeiasActions.updateIdeia({ id: this.id, payload: this.form.getRawValue() }),
    );
  }
}
