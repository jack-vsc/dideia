import { AsyncPipe } from '@angular/common';
import { Component, forwardRef, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { Store } from '@ngrx/store';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { take } from 'rxjs';
import { UsuariosActions } from '../../../store/usuarios/usuarios.actions';
import {
  selectOpcoesSeletorRe,
  selectUsuariosLoaded,
} from '../../../store/usuarios/usuarios.selectors';
import { NovoUsuarioModalComponent } from '../novo-usuario-modal/novo-usuario-modal.component';

/**
 * Campo de seleção de RE (ControlValueAccessor) para uso com formControlName.
 * Exibe "RE - Nome" nas opções; o FormControl guarda só a string do RE.
 */
@Component({
  selector: 'app-seletor-re',
  imports: [AsyncPipe, FormsModule, SelectModule, ButtonModule, NovoUsuarioModalComponent],
  templateUrl: './seletor-re.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SeletorReComponent),
      multi: true,
    },
  ],
})
export class SeletorReComponent implements ControlValueAccessor {
  private readonly store = inject(Store);

  /** id do input interno (acessibilidade / label for). */
  readonly inputId = input<string>('seletor-re');

  readonly opcoes$ = this.store.select(selectOpcoesSeletorRe);

  criacaoVisible = false;

  /** Valor do FormControl: apenas o RE (ex: RE000123). */
  value: string | null = null;
  disabled = false;

  private onChange: (value: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    this.store
      .select(selectUsuariosLoaded)
      .pipe(take(1), takeUntilDestroyed())
      .subscribe((loaded) => {
        if (!loaded) {
          this.store.dispatch(UsuariosActions.loadUsuarios());
        }
      });
  }

  writeValue(value: string | null): void {
    this.value = value;
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onSelect(re: string | null): void {
    this.aplicarValor(re);
  }

  onBlur(): void {
    this.onTouched();
  }

  abrirCriacao(): void {
    if (this.disabled) {
      return;
    }
    this.onTouched();
    this.criacaoVisible = true;
  }

  onUsuarioCriado(re: string): void {
    this.aplicarValor(re);
  }

  private aplicarValor(re: string | null): void {
    this.value = re;
    this.onChange(re);
    this.onTouched();
  }
}
