import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-transactions',
  standalone: true,
  imports: [],
  templateUrl: './add-transactions.component.html',
  styleUrl: './add-transactions.component.css',
})
export class AddTransactionsComponent {
  router = inject(Router);

  onClick() {
    this.router.navigateByUrl('/transactions/add');
  }
}
