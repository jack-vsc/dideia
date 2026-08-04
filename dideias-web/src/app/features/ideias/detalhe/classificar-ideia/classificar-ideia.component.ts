import { Component, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { ResultadoClassificacao } from '../../../../core/models';
import { SharedModule } from '../../../../shared/shared.module';
import { IdeiasActions } from '../../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../../store/ideias/ideias.selectors';

@Component({
  selector: 'app-classificar-ideia',
  imports: [SharedModule],
  templateUrl: './classificar-ideia.component.html',
})
export class ClassificarIdeiaComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly ideiaId = input.required<number>();

  readonly loading$: Observable<boolean> = this.store.select(selectLoading);

  readonly resultados: ResultadoClassificacao[] = ['Cancelada', 'Implantada'];

  visible = false;

  readonly form = this.fb.group({
    resultado_classificacao: this.fb.control<ResultadoClassificacao | null>(
      null,
      Validators.required,
    ),
    parecer: ['', Validators.required],
    re_responsavel_classificacao: ['', Validators.required],
  });

  constructor() {
    this.actions$
      .pipe(ofType(IdeiasActions.classificarIdeiaSuccess), takeUntilDestroyed())
      .subscribe(({ ideia }) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Ideia classificada',
          detail: `Ideia ${ideia.id} classificada como "${ideia.resultado_classificacao}".`,
        });
        this.visible = false;
      });
  }

  abrir(): void {
    this.form.reset();
    this.visible = true;
  }

  fechar(): void {
    this.visible = false;
  }

  campoInvalido(nome: keyof typeof this.form.controls): boolean {
    const controle = this.form.controls[nome];
    return controle.invalid && (controle.touched || controle.dirty);
  }

  submeter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { resultado_classificacao, parecer, re_responsavel_classificacao } =
      this.form.getRawValue();
    if (resultado_classificacao === null) {
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirmar classificação',
      message: `Classificar esta ideia como "${resultado_classificacao}"? Esta ação é irreversível e impede novas edições ou observações.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Voltar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.store.dispatch(
          IdeiasActions.classificarIdeia({
            id: this.ideiaId(),
            payload: { resultado_classificacao, parecer, re_responsavel_classificacao },
          }),
        );
      },
    });
  }
}
