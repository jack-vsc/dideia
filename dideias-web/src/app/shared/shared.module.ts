import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgxMaskDirective } from 'ngx-mask';

import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
// A partir do PrimeNG v18: CalendarModule -> DatePickerModule.
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
// A partir do PrimeNG v18: DropdownModule -> SelectModule e
// InputTextareaModule -> TextareaModule (os nomes antigos foram removidos).
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';

import { SeletorReComponent } from './components/seletor-re/seletor-re.component';
import { NovoUsuarioModalComponent } from './components/novo-usuario-modal/novo-usuario-modal.component';

/**
 * Módulos PrimeNG e componentes compartilhados, reexportados em um único lugar.
 * Basta importar SharedModule (em feature modules ou componentes standalone)
 * em vez de repetir imports do PrimeNG / shared em cada tela.
 */
const PRIMENG_MODULES = [
  ButtonModule,
  CardModule,
  ConfirmDialogModule,
  DatePickerModule,
  DialogModule,
  InputTextModule,
  ProgressSpinnerModule,
  SelectModule,
  TableModule,
  TagModule,
  TextareaModule,
  ToastModule,
  ToolbarModule,
  TooltipModule,
];

const SHARED_COMPONENTS = [SeletorReComponent, NovoUsuarioModalComponent];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    ...PRIMENG_MODULES,
    ...SHARED_COMPONENTS,
  ],
  exports: [
    CommonModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    ...PRIMENG_MODULES,
    ...SHARED_COMPONENTS,
  ],
})
export class SharedModule {}
