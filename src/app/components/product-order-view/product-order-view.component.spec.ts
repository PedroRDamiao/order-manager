import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductOrderViewComponent } from './product-order-view.component';

describe('ProductOrderViewComponent', () => {
  let component: ProductOrderViewComponent;
  let fixture: ComponentFixture<ProductOrderViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductOrderViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductOrderViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
