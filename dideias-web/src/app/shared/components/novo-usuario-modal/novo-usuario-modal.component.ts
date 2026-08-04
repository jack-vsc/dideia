import { AsyncPipe } from '@angular/common';
import { Component, inject, model, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { NgxMaskDirective } from 'ngx-mask';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Observable, filter } from 'rxjs';
import { RE_MASK, RE_PREFIX } from '../../constants/masks';
import { UsuariosActions } from '../../../store/usuarios/usuarios.actions';
import { selectLoading } from '../../../store/usuarios/usuarios.selectors';

/** RE literal "RE" + 6 dígitos (mesma regra do backend). */
const RE_FORMATO = /^RE\d{6}$/;

@Component({
  selector: 'app-novo-usuario-modal',
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    NgxMaskDirective,
  ],
  templateUrl: './novo-usuario-modal.component.html',
})
export class NovoUsuarioModalComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly messageService = inject(MessageService);

  /** Abertura controlada pelo pai (SeletorRe). */
  readonly visible = model(false);

  /** Emite o RE cadastrado para o pai selecionar no dropdown. */
  readonly usuarioCriado = output<string>();

  readonly RE_MASK = RE_MASK;
  readonly RE_PREFIX = RE_PREFIX;
  readonly loading$: Observable<boolean> = this.store.select(selectLoading);

  /** Mensagem de RE duplicado exibida dentro do modal. */
  erroDuplicado: string | null = null;

  readonly form = this.fb.group({
    re: ['', [Validators.required, Validators.pattern(RE_FORMATO)]],
    nome: ['', [Validators.required, Validators.minLength(3)]],
  });

  constructor() {
    this.actions$
      .pipe(
        ofType(UsuariosActions.createUsuarioSuccess),
        filter(() => this.visible()),
        takeUntilDestroyed(),
      )
      .subscribe(({ usuario }) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Usuário cadastrado',
          detail: `${usuario.re} (${usuario.nome}) foi cadastrado com sucesso.`,
        });
        this.usuarioCriado.emit(usuario.re);
        this.fechar();
      });

    this.actions$
      .pipe(
        ofType(UsuariosActions.createUsuarioFailure),
        filter(() => this.visible()),
        takeUntilDestroyed(),
      )
      .subscribe(({ error }) => {
        if (/já está cadastrado/i.test(error)) {
          this.erroDuplicado = error;
        }
      });
  }

  campoInvalido(nome: keyof typeof this.form.controls): boolean {
    const controle = this.form.controls[nome];
    return controle.invalid && (controle.touched || controle.dirty);
  }

  mensagemValidacaoRe(): string {
    const controle = this.form.controls.re;
    if (controle.hasError('required')) {
      return 'Campo obrigatório.';
    }
    if (controle.hasError('pattern')) {
      return 'Informe um RE no formato RE000000.';
    }
    return '';
  }

  mensagemValidacaoNome(): string {
    const controle = this.form.controls.nome;
    if (controle.hasError('required')) {
      return 'Campo obrigatório.';
    }
    if (controle.hasError('minlength')) {
      return 'Nome deve ter no mínimo 3 caracteres.';
    }
    return '';
  }

  onVisibleChange(aberto: boolean): void {
    this.visible.set(aberto);
    if (aberto) {
      this.resetar();
    } else {
      this.erroDuplicado = null;
    }
  }

  fechar(): void {
    this.visible.set(false);
    this.resetar();
  }

  submeter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.erroDuplicado = null;
    const { re, nome } = this.form.getRawValue();
    this.store.dispatch(UsuariosActions.createUsuario({ re, nome: nome.trim() }));
  }

  private resetar(): void {
    this.form.reset({ re: '', nome: '' });
    this.erroDuplicado = null;
  }
}
