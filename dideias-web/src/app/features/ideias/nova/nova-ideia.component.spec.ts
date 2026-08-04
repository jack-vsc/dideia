import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import { selectLoading } from '../../../store/ideias/ideias.selectors';
import { NovaIdeiaComponent } from './nova-ideia.component';

describe('NovaIdeiaComponent', () => {
  let fixture: ComponentFixture<NovaIdeiaComponent>;
  let component: NovaIdeiaComponent;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  const payloadValido = {
    re_autor: 'RE123',
    o_que_pode_ser_melhorado: 'Processo de abertura de chamados',
    como_e_feito_hoje: 'Planilha compartilhada',
    como_pode_ser_melhorado: 'Portal web com fila',
    qual_beneficio: 'Menos retrabalho',
  };

  beforeEach(async () => {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [NovaIdeiaComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideMockActions(() => actions$),
        MessageService,
        provideMockStore({
          selectors: [{ selector: selectLoading, value: false }],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatchSpy = vi.spyOn(store, 'dispatch');
    fixture = TestBed.createComponent(NovaIdeiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('não deve disparar createIdeia quando o formulário é inválido', () => {
    expect(component.form.invalid).toBe(true);

    component.submeter();

    expect(dispatchSpy).not.toHaveBeenCalled();
    expect(component.form.touched).toBe(true);
  });

  it('deve disparar createIdeia com o payload correto quando o formulário é válido', () => {
    component.form.setValue(payloadValido);
    expect(component.form.valid).toBe(true);

    component.submeter();

    expect(dispatchSpy).toHaveBeenCalledWith(
      IdeiasActions.createIdeia({ payload: payloadValido }),
    );
  });
});
