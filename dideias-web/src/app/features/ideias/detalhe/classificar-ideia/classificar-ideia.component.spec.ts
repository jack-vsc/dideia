import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideNgxMask } from 'ngx-mask';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { IdeiasActions } from '../../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../../store/ideias/ideias.selectors';
import {
  selectLoading as selectUsuariosLoading,
  selectOpcoesSeletorRe,
  selectUsuariosLoaded,
} from '../../../../store/usuarios/usuarios.selectors';
import { ClassificarIdeiaComponent } from './classificar-ideia.component';

describe('ClassificarIdeiaComponent', () => {
  let fixture: ComponentFixture<ClassificarIdeiaComponent>;
  let component: ClassificarIdeiaComponent;
  let store: MockStore;
  let confirmationService: ConfirmationService;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let confirmSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  const payloadValido = {
    resultado_classificacao: 'Implantada' as const,
    parecer: 'Viável e alinhada à estratégia',
    re_responsavel_classificacao: 'RE999',
  };

  beforeEach(async () => {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [ClassificarIdeiaComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideMockActions(() => actions$),
        MessageService,
        ConfirmationService,
        provideMockStore({
          selectors: [
            { selector: selectLoading, value: false },
            { selector: selectOpcoesSeletorRe, value: [] },
            { selector: selectUsuariosLoaded, value: true },
            { selector: selectUsuariosLoading, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    confirmationService = TestBed.inject(ConfirmationService);
    dispatchSpy = vi.spyOn(store, 'dispatch');
    confirmSpy = vi.spyOn(confirmationService, 'confirm').mockImplementation((confirmation) => {
      confirmation.accept?.();
      return confirmationService;
    });

    fixture = TestBed.createComponent(ClassificarIdeiaComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('ideiaId', 7);
    fixture.detectChanges();
  });

  it('não deve ter o campo data_classificacao no formulário nem DatePicker no template', () => {
    expect(Object.keys(component.form.controls)).toEqual([
      'resultado_classificacao',
      'parecer',
      're_responsavel_classificacao',
    ]);
    expect(component.form.contains('data_classificacao')).toBe(false);

    component.abrir();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p-datepicker')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Data da classificação');
  });

  it('não deve disparar classificarIdeia quando o formulário é inválido', () => {
    expect(component.form.invalid).toBe(true);

    component.submeter();

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(dispatchSpy).not.toHaveBeenCalled();
    expect(component.form.touched).toBe(true);
  });

  it('deve confirmar e disparar classificarIdeia sem data_classificacao no payload', () => {
    component.form.setValue(payloadValido);
    expect(component.form.valid).toBe(true);

    component.submeter();

    expect(confirmSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Confirmar classificação',
      } satisfies Partial<Confirmation>),
    );

    const action = dispatchSpy.mock.calls[0]?.[0] as ReturnType<
      typeof IdeiasActions.classificarIdeia
    >;
    expect(action).toEqual(
      IdeiasActions.classificarIdeia({
        id: 7,
        payload: payloadValido,
      }),
    );
    expect(action.payload).not.toHaveProperty('data_classificacao');
  });
});
