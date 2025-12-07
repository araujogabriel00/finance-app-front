import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, take } from 'rxjs';
import { InputTextComponent } from '../../input-text/input-text.component';
import { CATEGORIES } from '../../types/categories';
import { Transactions } from '../../types/transactions';
import { TransactionsService } from './../../services/transactions/transactions.service';
import { AddButtonComponent } from './add-button/add-button.component';
import { AddCategoryComponent } from './add-category/add-category.component';
import { AddAmountComponent } from './add-transaction/add-amount.component';
import { AddSpendComponent } from "../add-new-budgets/add-spend/add-spend.component";

@Component({
  selector: 'app-add-new-transactions',
  standalone: true,
  imports: [
    AddCategoryComponent,
    AddButtonComponent,
    ReactiveFormsModule,
    AddAmountComponent,
    InputTextComponent,
    AddSpendComponent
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
      if (this.addTransactionForm.get('amount')?.errors) {
        this.errors = 'Amount is required';
      }
    }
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
