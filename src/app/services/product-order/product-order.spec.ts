import { TestBed } from '@angular/core/testing';
import { ProductOrder } from './product-order';

describe('ProductOrder', () => {
  let service: ProductOrder;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductOrder);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
