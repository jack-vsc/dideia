import { Component, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { SharedModule } from '../../../../shared/shared.module';
import { IdeiasActions } from '../../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../../store/ideias/ideias.selectors';

@Component({
  selector: 'app-registrar-observacao',
  imports: [SharedModule],
  templateUrl: './registrar-observacao.component.html',
})
export class RegistrarObservacaoComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly messageService = inject(MessageService);

  readonly ideiaId = input.required<number>();

  readonly loading$: Observable<boolean> = this.store.select(selectLoading);

  visible = false;

  readonly form = this.fb.group({
    observacao: ['', Validators.required],
    re_responsavel_avaliacao: ['', Validators.required],
  });

  constructor() {
    this.actions$
      .pipe(ofType(IdeiasActions.addObservacaoSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.messageService.add({
          severity: 'success',
          summary: 'Observação registrada',
          detail: 'A observação foi adicionada à ideia.',
        });
        this.visible = false;
      });
  }

  abrir(): void {
    this.form.reset({ observacao: '', re_responsavel_avaliacao: '' });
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
    const { observacao, re_responsavel_avaliacao } = this.form.getRawValue();
    this.store.dispatch(
      IdeiasActions.addObservacao({
        id: this.ideiaId(),
        payload: { observacao, re_responsavel_avaliacao },
      }),
    );
  }
}
