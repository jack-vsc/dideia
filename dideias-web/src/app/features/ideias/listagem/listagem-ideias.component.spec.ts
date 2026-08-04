import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { IdeiaResumo } from '../../../core/models';
import { IdeiasActions } from '../../../store/ideias/ideias.actions';
import { selectAllIdeias, selectLoading } from '../../../store/ideias/ideias.selectors';
import { ListagemIdeiasComponent } from './listagem-ideias.component';

describe('ListagemIdeiasComponent', () => {
  let fixture: ComponentFixture<ListagemIdeiasComponent>;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;

  const ideiasMock: IdeiaResumo[] = [
    {
      id: 1,
      re_autor: 'RE001',
      data_registro: '2026-08-01',
      status: 'Em avaliação',
    },
    {
      id: 2,
      re_autor: 'RE002',
      data_registro: '2026-08-02',
      status: 'Implantada',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListagemIdeiasComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideMockStore({
          selectors: [
            { selector: selectAllIdeias, value: ideiasMock },
            { selector: selectLoading, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatchSpy = vi.spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(ListagemIdeiasComponent);
  });

  afterEach(() => {
    store.resetSelectors();
  });

  it('deve criar o componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve disparar loadIdeias no ngOnInit', () => {
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(IdeiasActions.loadIdeias());
  });

  it('deve renderizar a lista a partir do selector mockado', () => {
    fixture.detectChanges();

    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('Ideia 1');
    expect(texto).toContain('RE001');
    expect(texto).toContain('Em avaliação');

    expect(texto).toContain('Ideia 2');
    expect(texto).toContain('RE002');
    expect(texto).toContain('Implantada');

    const linhas = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(linhas.length).toBe(2);
  });

  it('deve atualizar a tabela quando o selector emitir nova lista', () => {
    fixture.detectChanges();

    store.overrideSelector(selectAllIdeias, [
      {
        id: 99,
        re_autor: 'RE999',
        data_registro: '2026-08-03',
        status: 'Cancelada',
      },
    ]);
    store.refreshState();
    fixture.detectChanges();

    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Ideia 99');
    expect(texto).toContain('RE999');
    expect(texto).toContain('Cancelada');
    expect(texto).not.toContain('Ideia 1');
  });

  it('deve exibir o botão Detalhar na coluna de ações de cada linha', () => {
    fixture.detectChanges();

    const linhas = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(linhas.length).toBe(ideiasMock.length);

    for (const linha of linhas) {
      const botao = linha.query(By.css('p-button'));
      expect(botao).toBeTruthy();
      const ariaLabel =
        typeof botao.componentInstance.ariaLabel === 'function'
          ? botao.componentInstance.ariaLabel()
          : botao.componentInstance.ariaLabel;
      expect(ariaLabel).toBe('Detalhar');
      expect(botao.componentInstance.icon).toBe('pi pi-eye');
    }
  });

  it('deve navegar para /ideias/:id ao clicar em Detalhar, com o id da linha correspondente', () => {
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate');
    fixture.detectChanges();

    const linhas = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(linhas.length).toBe(2);

    linhas[0].query(By.css('p-button')).triggerEventHandler('onClick', new Event('click'));
    expect(navigateSpy).toHaveBeenCalledWith(['/ideias', ideiasMock[0].id]);

    linhas[1].query(By.css('p-button')).triggerEventHandler('onClick', new Event('click'));
    expect(navigateSpy).toHaveBeenCalledWith(['/ideias', ideiasMock[1].id]);

    expect(navigateSpy).toHaveBeenCalledTimes(2);
  });
});
