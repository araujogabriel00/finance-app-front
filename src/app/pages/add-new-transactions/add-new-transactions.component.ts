import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, take } from 'rxjs';
import { InputDateComponent } from '../../input-date/input-date.component';
import { InputTextComponent } from '../../input-text/input-text.component';
import { CATEGORIES } from '../../types/categories';
import { Transactions } from '../../types/transactions';
import { DateValidators } from '../../validators/date.validators';
import { TransactionsService } from './../../services/transactions/transactions.service';
import { AddAmountComponent } from './add-amount/add-amount.component';
import { AddButtonComponent } from './add-button/add-button.component';
import { AddCategoryComponent } from './add-category/add-category.component';

@Component({
  selector: 'app-add-new-transactions',
  standalone: true,
  imports: [
    AddCategoryComponent,
    AddButtonComponent,
    ReactiveFormsModule,
    AddAmountComponent,
    InputTextComponent,
    InputDateComponent,
  ],
  templateUrl: './add-new-transactions.component.html',
  styleUrl: './add-new-transactions.component.css',
})
export class AddNewTransactionsComponent implements OnDestroy {
  router = inject(Router);
  addTransactionForm!: FormGroup;
  transactionsService = inject(TransactionsService);
  fb = inject(FormBuilder);
  subscription = new Subscription();
  usedCategories!: string[];
  categories = CATEGORIES;
  errors: any = '';

  constructor() {
    this.loadForm();
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  submitForm() {
    if (this.addTransactionForm.valid) {
      console.log('Transaction being added:', this.addTransactionForm.value);
      this.transactionsService.addTransaction(this.addTransactionForm.value);
      this.exitPage();
    } else {
      this.addTransactionForm.markAllAsTouched();
    }
  }

  getFormErrorMessage(): string {
    const dateError = this.getDateErrorMessage();
    if (dateError) return dateError;

    const categoryError = this.getErrosCategoria();
    if (categoryError) return categoryError;

    const amountError = this.getErrosValor();
    if (amountError) return amountError;

    const nameError = this.getNomeTransacaoErros();
    if (nameError) return nameError;

    return 'Por favor, preencha todos os campos corretamente';
  }


  getNomeTransacaoErros(): string {
    const nomeTransacaoControl = this.addTransactionForm.get('name');

    // Verificar outros erros
    if (nomeTransacaoControl?.errors) {
      if (nomeTransacaoControl.errors['required']) {
        return 'O nome é obrigatório';
      }
      if (nomeTransacaoControl.errors['minlength']) {
        return 'O nome deve ter pelo menos 3 caracteres';
      }
      if (nomeTransacaoControl.errors['maxlength']) {
        return 'O nome não pode ter mais de 30 caracteres';
      }
    }

    return '';
  }
  getErrosValor(): string {
    const amountControl = this.addTransactionForm.get('amount');
    if (amountControl?.errors) {
      if (amountControl.errors['required']) {
        return 'O valor é obrigatório';
      }
      if (amountControl.errors['min']) {
        return 'O valor deve ser maior que zero';
      }
      if (amountControl.errors['max']) {
        return 'O valor é muito alto';
      }
    }
    return '';
  }

  getErrosCategoria(): string {
    const categoriaControl = this.addTransactionForm.get('category');

    if (categoriaControl?.errors?.['required']) {
      return 'A categoria é obrigatória';
    }
    return '';
  }

  getDateErrorMessage(): string {
    const dateControl = this.addTransactionForm.get('date');
    // Verificar erros de data primeiro (mais específicos)
    if (dateControl?.errors) {
      if (dateControl.errors['required']) {
        return 'A data é obrigatória';
      }
      if (dateControl.errors['invalidDate']) {
        return 'A data informada é inválida';
      }
      if (dateControl.errors['futureDate']) {
        return 'A data não pode ser no futuro';
      }
      if (dateControl.errors['dateTooOld']) {
        const years = dateControl.errors['dateTooOld'].years;
        return `A data não pode ter mais de ${years} anos`;
      }
    }
    return '';
  }

  loadCategories() {
    this.subscription.add(
      this.transactionsService.transactions$
        .pipe(take(2))
        .subscribe((value: Transactions[]) => {
          let usedCategories = value.map((transaction) => transaction.category);
          if (usedCategories) {
            this.usedCategories = usedCategories;
            this.updateForm();
          }
        })
    );
  }

  loadForm() {
    this.addTransactionForm = this.fb.group({
      category: ['', Validators.required],
      amount: [
        0,
        [Validators.required, Validators.min(1), Validators.max(9999999)],
      ],
      name: [
        '',
        [
          Validators.maxLength(30),
          Validators.minLength(3),
          Validators.required,
        ],
      ],
      date: [
        '',
        [
          Validators.required,
          DateValidators.validDate(),
          DateValidators.notFuture(),
        ],
      ],
    });
  }

  updateForm() {
    if (this.usedCategories) {
      this.addTransactionForm.patchValue({
        category: this.categories.find(
          (category) => !this.isUsedCategory(category)
        ),
      });
    }
  }

  exitPage() {
    this.router.navigateByUrl('/transactions');
  }

  isUsedCategory(category: string): boolean {
    return this.usedCategories.some((used) => used == category);
  }
}
