import { Component, inject, DestroyRef } from '@angular/core';
import { ProductOrderService } from '../../services/product-order/product-order.service';
import { ProductOrder } from '../../models/product-order.model';
import { OrderStatus } from '../../models/order-status.enum';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { Observable } from 'rxjs/internal/Observable';
import { ProductDTO } from '../../models/data-transfer-objects/Product-dto';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { of, catchError } from 'rxjs';

@Component({
  imports: [AsyncPipe, RouterLink, CurrencyPipe],
  selector: 'app-product-order-view',
  styleUrl: './product-order-view.component.css',
  templateUrl: './product-order-view.component.html',
})
export class ProductOrderViewComponent {
  private readonly orderService = inject(ProductOrderService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute)
  private readonly destroyRef = inject(DestroyRef);

  public readonly orderStatus = OrderStatus
  public currentOrder$: Observable<ProductOrder | null> = this.route.params.pipe(
    switchMap((params) => this.orderService.getOrderById(Number(params['id']))
      .pipe(catchError((err) => { this.errorMessage = err.message; return of(null); }))
    )
  );
  public errorMessage: string | null = null;

  addProductToOrder(orderId: number, productName: string, productDescription: string, productPrice: number): void {
    this.errorMessage = null;
    const product: ProductDTO = {
      name: productName,
      description: productDescription,
      price: productPrice,
    };
    this.orderService.addProductToOrder(orderId, product).pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.errorMessage = null;
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      }
    );
  }

  removeProductFromOrder(orderId: number, productId: number): void {
    this.errorMessage = null;
    this.orderService.removeProductFromOrder(orderId, productId).pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.errorMessage = null;
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      }
    );
  }

  closeOrder(orderId: number): void {
    this.errorMessage = null;
    this.orderService.closeOrder(orderId).pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.errorMessage = null;
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      }
    );
  }
}
