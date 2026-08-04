import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MessageService } from 'primeng/api';
import { Observable, of } from 'rxjs';
import { IdeiaDetalhada } from '../../../core/models';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import {
  selectIdeiaSelecionada,
  selectLoading,
} from '../../../store/ideias/ideias.selectors';
import { AtualizarIdeiaComponent } from './atualizar-ideia.component';

describe('AtualizarIdeiaComponent', () => {
  let fixture: ComponentFixture<AtualizarIdeiaComponent>;
  let component: AtualizarIdeiaComponent;
  let store: MockStore;
  let router: Router;
  let messageService: MessageService;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  let messageSpy: ReturnType<typeof vi.spyOn>;
  let actions$: Observable<unknown>;

  const ideiaEmAvaliacao: IdeiaDetalhada = {
    id: 5,
    re_autor: 'RE555',
    re_autor_nome: 'Autor Teste',
    o_que_pode_ser_melhorado: 'Processo de abertura de chamados',
    como_e_feito_hoje: 'Planilha compartilhada',
    como_pode_ser_melhorado: 'Portal web com fila',
    qual_beneficio: 'Menos retrabalho',
    data_registro: '2026-08-01',
    data_classificacao: null,
    resultado_classificacao: null,
    parecer: null,
    re_responsavel_classificacao: null,
    re_responsavel_classificacao_nome: null,
    created_at: '2026-08-01T10:00:00.000Z',
    updated_at: '2026-08-01T10:00:00.000Z',
    observacoes: [],
  };

  const ideiaClassificada: IdeiaDetalhada = {
    ...ideiaEmAvaliacao,
    data_classificacao: '2026-08-03',
    resultado_classificacao: 'Cancelada',
    parecer: 'Fora do escopo atual',
    re_responsavel_classificacao: 'RE999',
    re_responsavel_classificacao_nome: 'Responsavel Teste',
  };

  async function configurar(ideia: IdeiaDetalhada | null): Promise<void> {
    actions$ = of();

    await TestBed.configureTestingModule({
      imports: [AtualizarIdeiaComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideMockActions(() => actions$),
        MessageService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id: '5' }) },
          },
        },
        provideMockStore({
          selectors: [
            { selector: selectIdeiaSelecionada, value: ideia },
            { selector: selectLoading, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    messageService = TestBed.inject(MessageService);
    dispatchSpy = vi.spyOn(store, 'dispatch');
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    messageSpy = vi.spyOn(messageService, 'add');

    fixture = TestBed.createComponent(AtualizarIdeiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('deve pré-preencher o formulário com os dados editáveis da ideia', async () => {
    await configurar(ideiaEmAvaliacao);

    expect(component.form.getRawValue()).toEqual({
      o_que_pode_ser_melhorado: 'Processo de abertura de chamados',
      como_e_feito_hoje: 'Planilha compartilhada',
      como_pode_ser_melhorado: 'Portal web com fila',
      qual_beneficio: 'Menos retrabalho',
    });
    expect(dispatchSpy).toHaveBeenCalledWith(IdeiasActions.loadIdeia({ id: 5 }));
  });

  it('deve disparar updateIdeia com o payload correto ao submeter', async () => {
    await configurar(ideiaEmAvaliacao);

    const payload = {
      o_que_pode_ser_melhorado: 'Processo revisado',
      como_e_feito_hoje: 'Planilha compartilhada',
      como_pode_ser_melhorado: 'Sistema integrado',
      qual_beneficio: 'Mais rastreabilidade',
    };
    component.form.setValue(payload);
    dispatchSpy.mockClear();

    component.submeter();

    expect(dispatchSpy).toHaveBeenCalledWith(
      IdeiasActions.updateIdeia({ id: 5, payload }),
    );
  });

  it('deve redirecionar para o detalhe quando a ideia já está classificada', async () => {
    await configurar(ideiaClassificada);

    expect(messageSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'warn',
        summary: 'Edição não permitida',
      }),
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/ideias', 5]);
    expect(component.form.getRawValue()).toEqual({
      o_que_pode_ser_melhorado: '',
      como_e_feito_hoje: '',
      como_pode_ser_melhorado: '',
      qual_beneficio: '',
    });
  });
});
