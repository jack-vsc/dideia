import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../store/ideias/ideias.selectors';

@Component({
  selector: 'app-nova-ideia',
  imports: [SharedModule],
  templateUrl: './nova-ideia.component.html',
})
export class NovaIdeiaComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly messageService = inject(MessageService);

  readonly loading$: Observable<boolean> = this.store.select(selectLoading);

  readonly form = this.fb.group({
    re_autor: ['', Validators.required],
    o_que_pode_ser_melhorado: ['', Validators.required],
    como_e_feito_hoje: ['', Validators.required],
    como_pode_ser_melhorado: ['', Validators.required],
    qual_beneficio: ['', Validators.required],
  });

  constructor() {
    this.actions$
      .pipe(ofType(IdeiasActions.createIdeiaSuccess), takeUntilDestroyed())
      .subscribe(({ ideia }) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Ideia registrada',
          detail: `Ideia ${ideia.id} criada com sucesso.`,
        });
        this.router.navigate(['/ideias']);
      });
  }

  campoInvalido(nome: keyof typeof this.form.controls): boolean {
    const controle = this.form.controls[nome];
    return controle.invalid && (controle.touched || controle.dirty);
  }

  cancelar(): void {
    this.router.navigate(['/ideias']);
  }

  submeter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.dispatch(IdeiasActions.createIdeia({ payload: this.form.getRawValue() }));
  }
}
