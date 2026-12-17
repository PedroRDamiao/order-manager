import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ProductOrderService } from './product-order.service';
import { OrderStatus } from '../../models/order-status.enum';
import { ProductDTO } from '../../models/data-transfer-objects/Product-dto';

describe('ProductOrderService', () => {
  let service: ProductOrderService;

  const validProduct: ProductDTO = {
    name: 'Mechanical Keyboard',
    description: 'Switches Cherry MX Red',
    price: 250,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductOrderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createOrder', () => {
    it('should create new open order with sequential ids and empty products', async () => {
      const first = await firstValueFrom(service.createOrder());
      const second = await firstValueFrom(service.createOrder());

      expect(first.id).toBe(1);
      expect(first.status).toBe(OrderStatus.Open);
      expect(first.products).toEqual([]);
      expect(first.totalPrice).toBe(0);

      expect(second.id).toBe(2);
    });
  });

  describe('getOrders', () => {
    it('should return all orders when no status filter provided', async () => {
      await firstValueFrom(service.createOrder());
      await firstValueFrom(service.createOrder());

      const orders = await firstValueFrom(service.getOrders());
      expect(orders.length).toBe(2);
    });

    it('should return all orders when status filter empty string', async () => {
      await firstValueFrom(service.createOrder());

      const orders = await firstValueFrom(service.getOrders(''));
      expect(orders.length).toBe(1);
    });

    it('should filter orders by status', async () => {
      const order1 = await firstValueFrom(service.createOrder());
      await firstValueFrom(service.createOrder());

      await firstValueFrom(service.addProductToOrder(order1.id, validProduct));
      await firstValueFrom(service.closeOrder(order1.id));

      const openOrders = await firstValueFrom(service.getOrders(OrderStatus.Open));
      const closedOrders = await firstValueFrom(service.getOrders(OrderStatus.Closed));

      expect(openOrders.length).toBe(1);
      expect(openOrders[0].status).toBe(OrderStatus.Open);

      expect(closedOrders.length).toBe(1);
      expect(closedOrders[0].id).toBe(order1.id);
      expect(closedOrders[0].status).toBe(OrderStatus.Closed);
    });
  });

  describe('getOrderById', () => {
    it('should return the order when id exists', async () => {
      const created = await firstValueFrom(service.createOrder());
      const found = await firstValueFrom(service.getOrderById(created.id));

      expect(found).toEqual(created);
    });

    it('should throw an error when order id does not exist', async () => {
      await expect(firstValueFrom(service.getOrderById(999))).rejects.toThrow(
        'undefined order with id 999'
      );
    });
  });

  describe('addProductToOrder', () => {
    it('should add a product, assign sequential id and recalculate totalPrice', async () => {
      const order = await firstValueFrom(service.createOrder());

      const afterFirst = await firstValueFrom(service.addProductToOrder(order.id, validProduct));
      expect(afterFirst.products.length).toBe(1);
      expect(afterFirst.products[0].id).toBe(1);
      expect(afterFirst.totalPrice).toBe(250);

      const secondProduct: ProductDTO = {
        name: 'Mouse',
        description: 'Optical gaming mouse',
        price: 100,
      };
      const afterSecond = await firstValueFrom(service.addProductToOrder(order.id, secondProduct));
      expect(afterSecond.products.length).toBe(2);
      expect(afterSecond.products[1].id).toBe(2);
      expect(afterSecond.totalPrice).toBe(350);
    });

    it('should fail if description exceeds 50 characters', async () => {
      const order = await firstValueFrom(service.createOrder());
      const invalidProduct: ProductDTO = {
        ...validProduct,
        description: 'a'.repeat(51),
      };

      await expect(
        firstValueFrom(service.addProductToOrder(order.id, invalidProduct))
      ).rejects.toThrow('Product description exceeds maximum length of 50 characters.');
    });

    it('should fail if description empty or whitespace', async () => {
      const order = await firstValueFrom(service.createOrder());
      const invalidProduct: ProductDTO = {
        ...validProduct,
        description: '   ',
      };

      await expect(
        firstValueFrom(service.addProductToOrder(order.id, invalidProduct))
      ).rejects.toThrow('Product description cannot be empty.');
    });

    it('should fail if name empty or whitespace', async () => {
      const order = await firstValueFrom(service.createOrder());
      const invalidProduct: ProductDTO = {
        ...validProduct,
        name: '   ',
      };

      await expect(
        firstValueFrom(service.addProductToOrder(order.id, invalidProduct))
      ).rejects.toThrow('Product name cannot be empty.');
    });

    it('should fail if order does not exist', async () => {
      await expect(
        firstValueFrom(service.addProductToOrder(999, validProduct))
      ).rejects.toThrow('Order with id 999 not found.');
    });

    it('should fail if order closed', async () => {
      const order = await firstValueFrom(service.createOrder());
      await firstValueFrom(service.addProductToOrder(order.id, validProduct));
      await firstValueFrom(service.closeOrder(order.id));

      await expect(
        firstValueFrom(service.addProductToOrder(order.id, validProduct))
      ).rejects.toThrow('Cannot add product to a closed order.');
    });
  });

  describe('removeProductFromOrder', () => {
    it('should remove a product and recalculate totalPrice', async () => {
      const order = await firstValueFrom(service.createOrder());
      const withOne = await firstValueFrom(service.addProductToOrder(order.id, validProduct));
      const withTwo = await firstValueFrom(
        service.addProductToOrder(order.id, {
          name: 'Mousepad',
          description: 'Big mousepad',
          price: 50,
        })
      );

      expect(withTwo.totalPrice).toBe(300);

      const afterRemoval = await firstValueFrom(
        service.removeProductFromOrder(order.id, withOne.products[0].id)
      );

      expect(afterRemoval.products.length).toBe(1);
      expect(afterRemoval.products[0].name).toBe('Mousepad');
      expect(afterRemoval.totalPrice).toBe(50);
    });

    it('should fail if order does not exist', async () => {
      await expect(
        firstValueFrom(service.removeProductFromOrder(999, 1))
      ).rejects.toThrow('Order with id 999 not found.');
    });

    it('should fail if product does not exist in order', async () => {
      const order = await firstValueFrom(service.createOrder());

      await expect(
        firstValueFrom(service.removeProductFromOrder(order.id, 999))
      ).rejects.toThrow(`Product with id 999 not found in order ${order.id}.`);
    });

    it('should fail if order closed', async () => {
      const order = await firstValueFrom(service.createOrder());
      const updated = await firstValueFrom(service.addProductToOrder(order.id, validProduct));
      await firstValueFrom(service.closeOrder(order.id));

      await expect(
        firstValueFrom(service.removeProductFromOrder(order.id, updated.products[0].id))
      ).rejects.toThrow('Cannot remove product from a closed order.');
    });
  });

  describe('closeOrder', () => {
    it('should close open order that has at least one product', async () => {
      const order = await firstValueFrom(service.createOrder());
      await firstValueFrom(service.addProductToOrder(order.id, validProduct));

      const closed = await firstValueFrom(service.closeOrder(order.id));
      expect(closed.status).toBe(OrderStatus.Closed);
    });

    it('should fail if order does not exist', async () => {
      await expect(firstValueFrom(service.closeOrder(999))).rejects.toThrow(
        'Order with id 999 not found.'
      );
    });

    it('should fail if order is already closed', async () => {
      const order = await firstValueFrom(service.createOrder());
      await firstValueFrom(service.addProductToOrder(order.id, validProduct));
      await firstValueFrom(service.closeOrder(order.id));

      await expect(firstValueFrom(service.closeOrder(order.id))).rejects.toThrow(
        `Order with id ${order.id} is already closed.`
      );
    });

    it('should fail if order has no products', async () => {
      const order = await firstValueFrom(service.createOrder());

      await expect(firstValueFrom(service.closeOrder(order.id))).rejects.toThrow(
        'Cannot close an order with no products.'
      );
    });
  });
});