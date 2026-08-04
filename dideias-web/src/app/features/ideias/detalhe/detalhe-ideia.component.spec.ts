import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideNgxMask } from 'ngx-mask';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { IdeiaDetalhada } from '../../../core/models';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import {
  selectIdeiaSelecionada,
  selectLoading,
} from '../../../store/ideias/ideias.selectors';
import {
  selectLoading as selectUsuariosLoading,
  selectOpcoesSeletorRe,
  selectUsuariosLoaded,
} from '../../../store/usuarios/usuarios.selectors';
import { DetalheIdeiaComponent } from './detalhe-ideia.component';

describe('DetalheIdeiaComponent', () => {
  let fixture: ComponentFixture<DetalheIdeiaComponent>;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  const ideiaEmAvaliacao: IdeiaDetalhada = {
    id: 7,
    re_autor: 'RE777777',
    re_autor_nome: 'Ana Autor',
    o_que_pode_ser_melhorado: 'Processo de abertura de chamados',
    como_e_feito_hoje: 'Planilha compartilhada',
    como_pode_ser_melhorado: 'Portal web com fila',
    qual_beneficio: 'Menos retrabalho',
    data_registro: '2026-08-01T10:00:00',
    data_classificacao: null,
    resultado_classificacao: null,
    parecer: null,
    re_responsavel_classificacao: null,
    re_responsavel_classificacao_nome: null,
    created_at: '2026-08-01T10:00:00.000Z',
    updated_at: '2026-08-01T10:00:00.000Z',
    observacoes: [
      {
        id: 1,
        ideia_id: 7,
        data_observacao: '2026-08-02T11:15:00',
        observacao: 'Alinhar com TI',
        re_responsavel_avaliacao: 'RE111111',
        re_responsavel_avaliacao_nome: 'Bruno Obs',
        created_at: '2026-08-02T11:00:00.000Z',
      },
    ],
  };

  const ideiaClassificada: IdeiaDetalhada = {
    ...ideiaEmAvaliacao,
    data_classificacao: '2026-08-03T09:45:00',
    resultado_classificacao: 'Implantada',
    parecer: 'Viável e alinhada à estratégia',
    re_responsavel_classificacao: 'RE999999',
    re_responsavel_classificacao_nome: 'Carla Class',
    updated_at: '2026-08-03T09:00:00.000Z',
  };

  function textoDaTela(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  function labelsDosBotoes(): string[] {
    return fixture.debugElement
      .queryAll(By.css('p-button'))
      .map((el) => {
        const host = el.nativeElement as HTMLElement;
        const attr = host.getAttribute('label') ?? host.getAttribute('ng-reflect-label');
        return (attr ?? host.textContent ?? '').trim();
      })
      .filter((label) => label.length > 0);
  }

  beforeEach(async () => {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [DetalheIdeiaComponent],
      providers: [
        provideNoopAnimations(),
        provideNgxMask(),
        provideRouter([]),
        provideMockActions(() => actions$),
        MessageService,
        ConfirmationService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id: '7' }) },
          },
        },
        provideMockStore({
          selectors: [
            { selector: selectIdeiaSelecionada, value: ideiaEmAvaliacao },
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
    fixture = TestBed.createComponent(DetalheIdeiaComponent);
  });

  afterEach(() => {
    store.resetSelectors();
  });

  it('deve disparar loadIdeia com o id da rota no ngOnInit', () => {
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(IdeiasActions.loadIdeia({ id: 7 }));
  });

  it('deve exibir os dados da ideia e suas observações', () => {
    fixture.detectChanges();

    const texto = textoDaTela();
    expect(texto).toContain('Ideia 7');
    expect(texto).toContain('RE777777 - Ana Autor');
    expect(texto).toContain('01/08/2026 10:00');
    expect(texto).toContain('Processo de abertura de chamados');
    expect(texto).toContain('Planilha compartilhada');
    expect(texto).toContain('Portal web com fila');
    expect(texto).toContain('Menos retrabalho');
    expect(texto).toContain('Em avaliação');
    expect(texto).toContain('Alinhar com TI');
    expect(texto).toContain('02/08/2026 11:15');
    expect(texto).toContain('RE111111 - Bruno Obs');
  });

  it('deve exibir só o RE quando o nome não vier no payload', () => {
    store.overrideSelector(selectIdeiaSelecionada, {
      ...ideiaEmAvaliacao,
      re_autor_nome: '',
      observacoes: [
        {
          ...ideiaEmAvaliacao.observacoes[0],
          re_responsavel_avaliacao_nome: undefined,
        },
      ],
    });
    store.refreshState();
    fixture.detectChanges();

    const texto = textoDaTela();
    expect(texto).toContain('RE777777');
    expect(texto).not.toContain('RE777777 -');
    expect(texto).toContain('RE111111');
    expect(texto).not.toContain('Bruno Obs');
  });

  it('deve exibir os botões de ação quando a ideia não está classificada', () => {
    fixture.detectChanges();

    const labels = labelsDosBotoes();
    expect(labels).toContain('Editar');
    expect(labels).toContain('Registrar Observação');
    expect(labels).toContain('Classificar');
    expect(textoDaTela()).not.toContain('Viável e alinhada à estratégia');
  });

  it('deve ocultar os botões de ação e exibir a classificação quando a ideia está classificada', () => {
    store.overrideSelector(selectIdeiaSelecionada, ideiaClassificada);
    store.refreshState();
    fixture.detectChanges();

    const labels = labelsDosBotoes();
    expect(labels).not.toContain('Editar');
    expect(labels).not.toContain('Registrar Observação');
    expect(labels).not.toContain('Classificar');

    const texto = textoDaTela();
    expect(texto).toContain('Classificação');
    expect(texto).toContain('Implantada');
    expect(texto).toContain('Viável e alinhada à estratégia');
    expect(texto).toContain('RE999999 - Carla Class');
    expect(texto).toContain('03/08/2026 09:45');
  });
});
