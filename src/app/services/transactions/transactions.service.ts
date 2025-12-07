import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, finalize, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Transactions } from '../../types/transactions';
import { AuthService } from '../auth/auth.service';

interface State {
  transactions: Transactions[];
  sort: string;
  category: string;
  search: string;
  mainLoading: boolean;
  budgetsLoading: boolean;
}

interface PageState {
  totalPages: number[];
  currentPage: number;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionsService {
  /* State */
  private state: BehaviorSubject<State> = new BehaviorSubject<State>({
    transactions: [],
    sort: 'Latest',
    category: 'All Transactions',
    search: '',
    mainLoading: true,
    budgetsLoading: true,
  });

  state$ = this.state.asObservable();

  /* Page states (must be separate from transaction state)*/
  private pageState: BehaviorSubject<PageState> =
    new BehaviorSubject<PageState>({
      totalPages: [],
      currentPage: 1,
    });

  pageState$ = this.pageState.asObservable();

  private transactions: BehaviorSubject<Transactions[]> = new BehaviorSubject<
    Transactions[]
  >([]);

  private loading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(
    true
  );

  loading$ = this.loading.asObservable();

  transactions$: Observable<Transactions[]> = this.transactions.asObservable();

  authService = inject(AuthService);

  baseURL = `${environment.apiUrl}/api/v1/transactions`;

  constructor(private http: HttpClient) {
    this.loadTransactions();
  }

  /* Load transactions for transactions page */
  loadTransactions() {
    this.updateMainLoading(true);
    this.loading.next(true);
    this.http
      .get<any>(`${this.baseURL}`, {})
      .pipe(
        map((data) => {
          this.generatePageButtons(data.totalPages);
          return data.transactions;
        })
      )
      .subscribe((transactions) => {
        this.transactions.next(transactions);
        this.loading.next(false);
      });
  }

  addTransaction(newTransaction: Transactions) {
    if (this.authService.getDemo()) {
      this.demoAdd(newTransaction);
    } else {
      this.http.post<Transactions>(this.baseURL, newTransaction).subscribe({
        error: (e) => console.log('An error has occurred', e),
        complete: () => {
          this.loadTransactions();
          console.log('Transaction added successfully');
        },
      });
    }
  }

  demoAdd(newTransaction: Transactions) {
    this.loading.next(true);
    this.transactions.next([
      ...this.transactions.getValue(),
      { ...newTransaction, id: 0 },
    ]);
    this.loading.next(false);
  }
  /* Transactions displayed on transactions page */
  getTransactions() {
    return this.state$.pipe(map((state) => state.transactions));
  }

  /* Get loading state */
  getMainLoading() {
    return this.state$.pipe(map((state) => state.mainLoading));
  }

  /* Get budget loading state */
  getBudgetsLoading() {
    return this.state$.pipe(map((state) => state.budgetsLoading));
  }

  /* Transactions displayed on budgets page card*/
  fetchTransactions(category: string) {
    this.updateBudgetsLoading(true);
    let params = new HttpParams()
      .set('category', category)
      .set('page', 1)
      .set('sort', 'All Transactions')
      .set('search', '');

    return this.http
      .get<any>(`${this.baseURL}`, {
        params: params,
      })
      .pipe(
        map((res) => res.transactions),
        finalize(() => this.updateBudgetsLoading(false))
      );
  }

  /* Get current sorting */
  getSort() {
    return this.state$.pipe(map((map) => map.sort));
  }

  /* Get current category */
  getCategory() {
    return this.state$.pipe(map((map) => map.category));
  }

  /* Get total pages */
  getTotalPages() {
    return this.pageState$.pipe(map((state) => state.totalPages));
  }

  /* Refresh transactions list (Called after a change is made)*/
  refreshTransactions() {
    this.loadTransactions();
  }

  /* Navigate to a specific page  */
  changePage(currentPage: number) {
    this.pageState.next({ ...this.pageState.getValue(), currentPage });
    this.refreshTransactions();
  }

  /* Go to next page as long as its not over total page length */
  incrementPage() {
    let currentPage = this.pageState.getValue().currentPage;
    let totalPages = this.pageState.getValue().totalPages.length;
    currentPage = currentPage + 1;
    if (!(currentPage > totalPages)) {
      this.pageState.next({ ...this.pageState.getValue(), currentPage });
    }
    this.refreshTransactions();
  }

  /* Go to previous page as long as its not 0 lol */
  decrementPage() {
    let currentPage = this.pageState.getValue().currentPage;
    currentPage = currentPage - 1;
    if (!(currentPage < 1)) {
      this.pageState.next({ ...this.pageState.getValue(), currentPage });
    }
    this.refreshTransactions();
  }

  /* Update sorting method currently implemented on list */
  updateSort(sort: string) {
    this.state.next({ ...this.state.getValue(), sort });
    this.refreshTransactions();
  }

  /*Update loading state*/
  updateMainLoading(mainLoading: boolean) {
    this.state.next({ ...this.state.getValue(), mainLoading });
  }

  /*Update budgets loading*/
  updateBudgetsLoading(budgetsLoading: boolean) {
    this.state.next({ ...this.state.getValue(), budgetsLoading });
  }

  /* Update Category */

  updateCategory(category: string) {
    this.state.next({ ...this.state.getValue(), category });
    this.pageState.next({ ...this.pageState.getValue(), currentPage: 1 });
    this.refreshTransactions();
  }

  /* Update Search */
  updateSearch(search: string) {
    this.state.next({ ...this.state.getValue(), search });
    this.pageState.next({ ...this.pageState.getValue(), currentPage: 1 });
    this.refreshTransactions();
  }

  /* Generate Page Buttons */
  generatePageButtons(data: number) {
    console.log('DATA:', data);
    if (data !== this.pageState.getValue().totalPages.length) {
      console.log('DATA:', data);
      // Generate total page count
      this.pageState.next({
        ...this.pageState.getValue(),
        totalPages: this.createArray(Math.ceil(data / 10)),
      });
    }
  }

  /*Create array*/
  createArray = (num: number) => Array.from({ length: num }, (_, i) => i + 1);
}
