import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Input, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction } from '../../models/banking.models';
import { TransactionsActions } from '../../store/transactions/transactions.actions';
import {
  selectSelectedTransaction,
  selectSelectedTransactionError,
  selectSelectedTransactionLoading,
} from '../../store/transactions/transactions.feature';

@Component({
  selector: 'app-transaction-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './transaction-overview.component.html',
  styleUrl: './transaction-overview.component.scss',
})
export class TransactionOverviewComponent implements OnInit {
  @Input() transactionId!: string;

  private readonly store = inject(Store);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);

  private current: Transaction | null = null;

  readonly transaction$ = this.store.select(selectSelectedTransaction);
  readonly loading$ = this.store.select(selectSelectedTransactionLoading);
  readonly error$ = this.store.select(selectSelectedTransactionError);

  ngOnInit(): void {
    this.store.dispatch(
      TransactionsActions.loadTransaction({ transactionId: Number(this.transactionId) }),
    );
    this.transaction$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tx) => (this.current = tx));
  }

  goBack(): void {
    this.location.back();
  }

  exportPdf(): void {
    const tx = this.current;
    if (!tx) {
      return;
    }

    const doc = new jsPDF();
    const formatMoney = (value: number) =>
      `${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tx.currency}`;

    doc.setFontSize(18);
    doc.setTextColor('#fa5400');
    doc.text('Swedbank Demo Bank', 14, 20);

    doc.setFontSize(13);
    doc.setTextColor('#1f2430');
    doc.text('Transaction Summary', 14, 30);

    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 37);

    autoTable(doc, {
      startY: 44,
      theme: 'striped',
      headStyles: { fillColor: [250, 84, 0] },
      head: [['Field', 'Value']],
      body: [
        ['Transaction ID', String(tx.id)],
        ['Account ID', String(tx.accountId)],
        ['Type', tx.type],
        ['Amount', formatMoney(tx.amount)],
        ['Currency', tx.currency],
        ['Balance after', formatMoney(tx.balanceAfter)],
        ['Date & time', new Date(tx.occurredAt).toLocaleString()],
        ['Description', tx.description || '-'],
        ['Related account', tx.relatedAccountId != null ? String(tx.relatedAccountId) : '-'],
      ],
    });

    doc.save(`transaction-${tx.id}.pdf`);
  }
}
