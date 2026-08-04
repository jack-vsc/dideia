import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideNgxMask } from 'ngx-mask';
import { MessageService } from 'primeng/api';
import { Observable, firstValueFrom, of } from 'rxjs';
import { UsuariosActions } from '../../../store/usuarios/usuarios.actions';
import {
  OpcaoSeletorRe,
  selectLoading,
  selectOpcoesSeletorRe,
  selectUsuariosLoaded,
} from '../../../store/usuarios/usuarios.selectors';
import { SeletorReComponent } from './seletor-re.component';

describe('SeletorReComponent', () => {
  let fixture: ComponentFixture<SeletorReComponent>;
  let component: SeletorReComponent;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  const opcoesMock: OpcaoSeletorRe[] = [
    { re: 'RE000001', nome: 'Ana', label: 'RE000001 - Ana' },
    { re: 'RE000002', nome: 'Bruno', label: 'RE000002 - Bruno' },
  ];

  beforeEach(async () => {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [SeletorReComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideMockActions(() => actions$),
        MessageService,
        provideMockStore({
          selectors: [
            { selector: selectOpcoesSeletorRe, value: opcoesMock },
            { selector: selectUsuariosLoaded, value: true },
            { selector: selectLoading, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatchSpy = vi.spyOn(store, 'dispatch');
    fixture = TestBed.createComponent(SeletorReComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('ControlValueAccessor', () => {
    it('deve aplicar o valor via writeValue (apenas o RE)', () => {
      component.writeValue('RE000001');
      expect(component.value).toBe('RE000001');
    });

    it('deve propagar seleção via registerOnChange guardando só o RE', () => {
      const onChange = vi.fn();
      const onTouched = vi.fn();
      component.registerOnChange(onChange);
      component.registerOnTouched(onTouched);

      component.onSelect('RE000002');

      expect(component.value).toBe('RE000002');
      expect(onChange).toHaveBeenCalledWith('RE000002');
      expect(onTouched).toHaveBeenCalled();
    });

    it('deve atualizar disabled via setDisabledState', () => {
      component.setDisabledState(true);
      expect(component.disabled).toBe(true);

      component.setDisabledState(false);
      expect(component.disabled).toBe(false);
    });

    it('deve aplicar RE emitido pelo modal no form pai', () => {
      const onChange = vi.fn();
      component.registerOnChange(onChange);

      component.onUsuarioCriado('RE000099');

      expect(component.value).toBe('RE000099');
      expect(onChange).toHaveBeenCalledWith('RE000099');
    });
  });

  describe('lista de opções', () => {
    it('deve expor opções com label "RE - Nome"', async () => {
      const lista = await firstValueFrom(component.opcoes$);
      expect(lista).toEqual(opcoesMock);
      expect(lista.map((o) => o.label)).toEqual(['RE000001 - Ana', 'RE000002 - Bruno']);
    });

    it('deve manter só o RE no label quando o nome estiver vazio', async () => {
      store.overrideSelector(selectOpcoesSeletorRe, [
        { re: 'RE000003', nome: '', label: 'RE000003' },
      ]);
      store.refreshState();
      fixture.detectChanges();

      const lista = await firstValueFrom(component.opcoes$);
      expect(lista[0].label).toBe('RE000003');
      expect(lista[0].label).not.toContain(' - ');
    });

    it('deve passar optionLabel/optionValue ao p-select para exibir label e guardar RE', () => {
      const selectDe: DebugElement = fixture.debugElement.query(By.css('p-select'));
      expect(selectDe).toBeTruthy();
      const inst = selectDe.componentInstance;
      const options = typeof inst.options === 'function' ? inst.options() : inst.options;
      const optionLabel =
        typeof inst.optionLabel === 'function' ? inst.optionLabel() : inst.optionLabel;
      const optionValue =
        typeof inst.optionValue === 'function' ? inst.optionValue() : inst.optionValue;

      expect(options).toEqual(opcoesMock);
      expect(optionLabel).toBe('label');
      expect(optionValue).toBe('re');
    });
  });

  describe('botão de criação', () => {
    it('deve abrir o modal ao clicar no botão "+"', () => {
      expect(component.criacaoVisible).toBe(false);

      const botao = fixture.debugElement.query(By.css('p-button'));
      botao.triggerEventHandler('onClick', new Event('click'));
      fixture.detectChanges();

      expect(component.criacaoVisible).toBe(true);
    });

    it('não deve abrir o modal quando desabilitado', () => {
      component.setDisabledState(true);

      component.abrirCriacao();

      expect(component.criacaoVisible).toBe(false);
    });
  });

  it('não deve disparar loadUsuarios quando a lista já foi carregada', () => {
    expect(dispatchSpy).not.toHaveBeenCalledWith(UsuariosActions.loadUsuarios());
  });
});

describe('SeletorReComponent (lista ainda não carregada)', () => {
  it('deve disparar loadUsuarios quando loaded é false', async () => {
    await TestBed.configureTestingModule({
      imports: [SeletorReComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideMockActions(() => of()),
        MessageService,
        provideMockStore({
          selectors: [
            { selector: selectOpcoesSeletorRe, value: [] },
            { selector: selectUsuariosLoaded, value: false },
            { selector: selectLoading, value: false },
          ],
        }),
      ],
    }).compileComponents();

    const store = TestBed.inject(MockStore);
    const dispatchSpy = vi.spyOn(store, 'dispatch');

    const fixture = TestBed.createComponent(SeletorReComponent);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(UsuariosActions.loadUsuarios());
  });
});
