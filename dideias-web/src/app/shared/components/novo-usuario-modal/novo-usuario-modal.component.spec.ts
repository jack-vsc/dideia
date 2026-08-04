import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideNgxMask } from 'ngx-mask';
import { MessageService } from 'primeng/api';
import { Subject } from 'rxjs';
import { UsuariosActions } from '../../../store/usuarios/usuarios.actions';
import { selectLoading } from '../../../store/usuarios/usuarios.selectors';
import { NovoUsuarioModalComponent } from './novo-usuario-modal.component';

describe('NovoUsuarioModalComponent', () => {
  let fixture: ComponentFixture<NovoUsuarioModalComponent>;
  let component: NovoUsuarioModalComponent;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Subject<unknown>;
  let messageService: MessageService;

  beforeEach(async () => {
    actions$ = new Subject<unknown>();

    await TestBed.configureTestingModule({
      imports: [NovoUsuarioModalComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideMockActions(() => actions$),
        MessageService,
        provideMockStore({
          selectors: [{ selector: selectLoading, value: false }],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    messageService = TestBed.inject(MessageService);
    dispatchSpy = vi.spyOn(store, 'dispatch');
    fixture = TestBed.createComponent(NovoUsuarioModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    actions$.complete();
  });

  describe('validação do formulário', () => {
    it('deve ser inválido quando o RE está vazio', () => {
      component.form.setValue({ re: '', nome: 'Maria Silva' });
      expect(component.form.invalid).toBe(true);
      expect(component.form.controls.re.hasError('required')).toBe(true);
    });

    it('deve ser inválido quando o RE não segue o formato RE000000', () => {
      component.form.setValue({ re: 'RE123', nome: 'Maria Silva' });
      expect(component.form.invalid).toBe(true);
      expect(component.form.controls.re.hasError('pattern')).toBe(true);
    });

    it('deve ser inválido quando o nome está ausente', () => {
      component.form.setValue({ re: 'RE000123', nome: '' });
      expect(component.form.invalid).toBe(true);
      expect(component.form.controls.nome.hasError('required')).toBe(true);
    });

    it('deve ser inválido quando o nome tem menos de 3 caracteres', () => {
      component.form.setValue({ re: 'RE000123', nome: 'Ab' });
      expect(component.form.invalid).toBe(true);
      expect(component.form.controls.nome.hasError('minlength')).toBe(true);
    });

    it('deve ser válido com RE e nome corretos', () => {
      component.form.setValue({ re: 'RE000123', nome: 'Maria Silva' });
      expect(component.form.valid).toBe(true);
    });

    it('ao digitar dígitos no input mascarado, o FormControl deve ficar RE + 6 dígitos', () => {
      component.visible.set(true);
      component.form.controls.nome.setValue('Maria Silva');
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('#novo_re') as HTMLInputElement;
      expect(input).toBeTruthy();

      input.focus();
      for (const digito of '123456') {
        input.value = `${input.value.replace(/\D/g, '')}${digito}`;
        const digits = (input.value.match(/\d/g) ?? []).join('').slice(0, 6);
        input.value = `RE${digits}`;
        input.dispatchEvent(
          new InputEvent('input', { bubbles: true, data: digito, inputType: 'insertText' }),
        );
        fixture.detectChanges();
      }

      expect(component.form.controls.re.value).toBe('RE123456');
      expect(component.form.valid).toBe(true);
    });

    it('não deve disparar createUsuario quando o formulário é inválido', () => {
      component.form.setValue({ re: '', nome: '' });

      component.submeter();

      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(component.form.touched).toBe(true);
    });
  });

  describe('campo nome no DOM', () => {
    it('deve renderizar o input de nome quando o modal está aberto', () => {
      component.visible.set(true);
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('#novo_nome') as HTMLInputElement;
      expect(input).toBeTruthy();
      expect(fixture.nativeElement.textContent).toContain('Nome');
    });

    it('deve exibir mensagem de obrigatório no campo nome', () => {
      component.visible.set(true);
      fixture.detectChanges();

      component.form.controls.nome.setValue('');
      component.form.controls.nome.markAsTouched();
      fixture.detectChanges();

      expect(component.mensagemValidacaoNome()).toBe('Campo obrigatório.');
      expect(fixture.nativeElement.textContent).toContain('Campo obrigatório.');
    });

    it('deve exibir mensagem de tamanho mínimo no campo nome', () => {
      component.visible.set(true);
      fixture.detectChanges();

      component.form.controls.nome.setValue('Ab');
      component.form.controls.nome.markAsDirty();
      fixture.detectChanges();

      expect(component.mensagemValidacaoNome()).toBe('Nome deve ter no mínimo 3 caracteres.');
      expect(fixture.nativeElement.textContent).toContain('Nome deve ter no mínimo 3 caracteres.');
    });
  });

  describe('submissão', () => {
    it('deve disparar createUsuario com re e nome', () => {
      component.form.setValue({ re: 'RE000456', nome: '  Bruno Costa  ' });

      component.submeter();

      expect(dispatchSpy).toHaveBeenCalledWith(
        UsuariosActions.createUsuario({ re: 'RE000456', nome: 'Bruno Costa' }),
      );
    });
  });

  describe('sucesso na criação', () => {
    it('deve emitir o RE criado, fechar o modal e exibir toast', () => {
      const emitidos: string[] = [];
      component.usuarioCriado.subscribe((re) => emitidos.push(re));
      const addSpy = vi.spyOn(messageService, 'add');

      component.visible.set(true);
      actions$.next(
        UsuariosActions.createUsuarioSuccess({
          usuario: { re: 'RE000789', nome: 'Ana Souza' },
        }),
      );

      expect(emitidos).toEqual(['RE000789']);
      expect(component.visible()).toBe(false);
      expect(addSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: 'success',
          detail: 'RE000789 (Ana Souza) foi cadastrado com sucesso.',
        }),
      );
    });

    it('não deve emitir quando o modal está fechado', () => {
      const emitidos: string[] = [];
      component.usuarioCriado.subscribe((re) => emitidos.push(re));

      component.visible.set(false);
      actions$.next(
        UsuariosActions.createUsuarioSuccess({
          usuario: { re: 'RE000789', nome: 'Ana Souza' },
        }),
      );

      expect(emitidos).toEqual([]);
    });
  });

  describe('RE duplicado', () => {
    it('deve exibir a mensagem de erro no modal', () => {
      component.visible.set(true);

      actions$.next(
        UsuariosActions.createUsuarioFailure({
          error: 'RE RE000123 já está cadastrado',
        }),
      );

      expect(component.erroDuplicado).toBe('RE RE000123 já está cadastrado');
      expect(component.visible()).toBe(true);
    });
  });
});
