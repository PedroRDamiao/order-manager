import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { ProductOrderViewComponent } from './product-order-view.component';
import { ProductOrderService } from '../../services/product-order/product-order.service';
import { OrderStatus } from '../../models/order-status.enum';

describe('ProductOrderViewComponent', () => {
  let component: ProductOrderViewComponent;
  let fixture: ComponentFixture<ProductOrderViewComponent>;
  let service: ProductOrderService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductOrderViewComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { params: of({ id: '1' }) },
        },
      ],
    }).compileComponents();

    service = TestBed.inject(ProductOrderService);
    await firstValueFrom(service.createOrder());

    fixture = TestBed.createComponent(ProductOrderViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render order details', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Order Details - ID: 1');
    expect(fixture.nativeElement.textContent).toContain(`Status: ${OrderStatus.Open}`);
  });

  it('should add a product to order', async () => {
    component.addProductToOrder(1, 'Keyboard', 'Mechanical switches', 250);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Keyboard');
    expect(fixture.nativeElement.textContent).toContain('Mechanical switches');
  });

  it('should remove a product from order', async () => {
    component.addProductToOrder(1, 'Mouse', 'Wireless mouse', 100);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Mouse');

    component.removeProductFromOrder(1, 1);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain('Mouse');
  });

  it('should close the order when has products', async () => {
    component.addProductToOrder(1, 'Monitor', '24-inch IPS', 800);
    component.closeOrder(1);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain(`Status: ${OrderStatus.Closed}`);
  });

  it('should set errorMessage when closing order with no products', async () => {
    component.closeOrder(1);
    await fixture.whenStable();

    expect(component.errorMessage).toBe('Cannot close an order with no products.');
  });
});