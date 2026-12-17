import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject, DestroyRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductOrderService } from '../../services/product-order/product-order.service';
import { OrderStatus } from '../../models/order-status.enum';

@Component({
  imports: [AsyncPipe, RouterLink, CurrencyPipe],
  selector: 'app-product-order-list',
  styleUrl: './product-order-list.component.css',
  templateUrl: './product-order-list.component.html',
})
export class ProductOrderListComponent {
  private readonly OrderService = inject(ProductOrderService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  public readonly orderStatus = OrderStatus;

  public order$ = this.OrderService.getOrders();
  public errorMessage: string | null = null;

  createOrder(): void {
    this.errorMessage = null;
    this.OrderService.createOrder().pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (newOrder) => {
          this.router.navigate(['/product-orders', newOrder.id])  
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      });
  }

  onFilterChange(status: string): void {
    this.errorMessage = null;
    this.order$ = this.OrderService.getOrders(status ? status as OrderStatus : '');
  }
}
