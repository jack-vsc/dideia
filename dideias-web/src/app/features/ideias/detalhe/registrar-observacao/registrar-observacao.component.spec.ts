import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideNgxMask } from 'ngx-mask';
import { MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { IdeiasActions } from '../../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../../store/ideias/ideias.selectors';
import {
  selectLoading as selectUsuariosLoading,
  selectOpcoesSeletorRe,
  selectUsuariosLoaded,
} from '../../../../store/usuarios/usuarios.selectors';
import { RegistrarObservacaoComponent } from './registrar-observacao.component';

describe('RegistrarObservacaoComponent', () => {
  let fixture: ComponentFixture<RegistrarObservacaoComponent>;
  let component: RegistrarObservacaoComponent;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  beforeEach(async () => {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [RegistrarObservacaoComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideMockActions(() => actions$),
        MessageService,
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
    dispatchSpy = vi.spyOn(store, 'dispatch');
    fixture = TestBed.createComponent(RegistrarObservacaoComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('ideiaId', 7);
    fixture.detectChanges();
  });

  it('não deve ter o campo data_observacao no formulário nem DatePicker no template', () => {
    expect(Object.keys(component.form.controls)).toEqual([
      'observacao',
      're_responsavel_avaliacao',
    ]);
    expect(component.form.contains('data_observacao')).toBe(false);

    component.abrir();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p-datepicker')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Data da observação');
  });

  it('não deve disparar addObservacao quando o formulário é inválido', () => {
    component.form.patchValue({
      observacao: '',
      re_responsavel_avaliacao: '',
    });
    expect(component.form.invalid).toBe(true);

    component.submeter();

    expect(dispatchSpy).not.toHaveBeenCalled();
    expect(component.form.touched).toBe(true);
  });

  it('deve disparar addObservacao sem data_observacao no payload', () => {
    component.form.setValue({
      observacao: 'Alinhar com a área de TI',
      re_responsavel_avaliacao: 'RE321',
    });
    expect(component.form.valid).toBe(true);

    component.submeter();

    const action = dispatchSpy.mock.calls[0]?.[0] as ReturnType<
      typeof IdeiasActions.addObservacao
    >;
    expect(action).toEqual(
      IdeiasActions.addObservacao({
        id: 7,
        payload: {
          observacao: 'Alinhar com a área de TI',
          re_responsavel_avaliacao: 'RE321',
        },
      }),
    );
    expect(action.payload).not.toHaveProperty('data_observacao');
  });
});
