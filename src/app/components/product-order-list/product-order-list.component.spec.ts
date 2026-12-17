import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ProductOrderListComponent } from './product-order-list.component';
import { ProductOrderService } from '../../services/product-order/product-order.service';
import { OrderStatus } from '../../models/order-status.enum';

describe('ProductOrderListComponent', () => {
  let component: ProductOrderListComponent;
  let fixture: ComponentFixture<ProductOrderListComponent>;
  let service: ProductOrderService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductOrderListComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductOrderListComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(ProductOrderService);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('should create and show empty state when no orders', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('No orders found.');
  });

  it('should render orders from service', async () => {
    await firstValueFrom(service.createOrder());
    await fixture.whenStable();

    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain(`1 - ${OrderStatus.Open} - 0 item(s)`);
    expect(items[0].querySelector('a')?.textContent).toContain('View Details');
  });

  it('should create a new order and navigate to details page', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const newOrderButton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    newOrderButton.click();
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith(['/product-orders', 1]);
  });

  it('should set errorMessage when creating order fails', async () => {
    vi.spyOn(service, 'createOrder').mockReturnValue(
      throwError(() => new Error('Failed to create order.'))
    );

    component.createOrder();
    await fixture.whenStable();

    expect(component.errorMessage).toBe('Failed to create order.');
  });

  it('should filter orders by status', async () => {
    await firstValueFrom(service.createOrder());
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain('No orders found.');

    component.onFilterChange(OrderStatus.Closed);
    const closedOrders = await firstValueFrom(component.order$);
    expect(closedOrders).toEqual([]);

    component.onFilterChange(OrderStatus.Open);
    const openOrders = await firstValueFrom(component.order$);
    expect(openOrders.length).toBe(1);
    expect(openOrders[0].status).toBe(OrderStatus.Open);
  });
});