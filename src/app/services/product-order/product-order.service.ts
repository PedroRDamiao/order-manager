import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, of, throwError } from 'rxjs';
import { ProductOrder } from '../../models/product-order.model';
import { Product } from '../../models/product.model';
import { OrderStatus } from '../../models/order-status.enum';
import { ProductDTO } from '../../models/data-transfer-objects/Product-dto';

@Injectable({ providedIn: 'root' })
export class ProductOrderService {
    private readonly descriptionMaxLength: number = 50;
    private readonly orderSubject: BehaviorSubject<ProductOrder[]> = new BehaviorSubject<ProductOrder[]>([]);
    public readonly orders$: Observable<ProductOrder[]> = this.orderSubject.asObservable();

    getOrders(status?: OrderStatus | ''): Observable<ProductOrder[]> {
        return this.orders$.pipe(map(o => o.filter(order => !status || order.status === status)));
    }

    getOrderById(id: number): Observable<ProductOrder> {
        return this.orders$.pipe(
            map(orders => {
                const order = orders.find(o => o.id === id);
                if (!order) {
                    throw new Error(`undefined order with id ${id}`);
                }
                return order;
            })
        )
    }

    createOrder(): Observable<ProductOrder> {
        const currentOrders = this.orderSubject.value;
        const maxId = currentOrders.length > 0 ? Math.max(...currentOrders.map(order => order.id)) : 0;
        const newOrder: ProductOrder = {
            id: maxId + 1,
            products: [],
            status: OrderStatus.Open,
            totalPrice: 0,
        };
        this.orderSubject.next([...currentOrders, newOrder]);
        return of(newOrder);
    }

    addProductToOrder(orderId: number, product: ProductDTO): Observable<ProductOrder> {
        if (product.description.trim().length > this.descriptionMaxLength) {
            return throwError(() => new Error(`Product description exceeds maximum length of ${this.descriptionMaxLength} characters.`));
        }
        if (product.description.trim().length === 0) {
            return throwError(() => new Error(`Product description cannot be empty.`));
        }
        if (product.name.trim().length === 0) {
            return throwError(() => new Error(`Product name cannot be empty.`));
        }
        const order = this.orderSubject.value.find(o => o.id === orderId);
        if (!order) {
            return throwError(() => new Error(`Order with id ${orderId} not found.`));
        }
        if (order.status === OrderStatus.Closed) {
            return throwError(() => new Error(`Cannot add product to a closed order.`));
        }
        const productModel: Product = {
            id: order.products.length > 0 ? Math.max(...order.products.map(p => p.id)) + 1 : 1,
            name: product.name,
            description: product.description,
            price: product.price,
        }
        const updatedProducts = [...order.products, productModel];
        const updatedTotalPrice = updatedProducts.reduce((total, p) => total + p.price, 0);
        const updatedOrder = { ...order, products: updatedProducts, totalPrice: updatedTotalPrice };
        const updatedOrders = this.orderSubject.value.map(o => o.id === order.id ? updatedOrder : o);
        this.orderSubject.next(updatedOrders);
        return of(updatedOrder);
    }

    removeProductFromOrder(orderId: number, productId: number): Observable<ProductOrder> {
        const order = this.orderSubject.value.find(o => o.id === orderId);
        if (!order) {
            return throwError(() => new Error(`Order with id ${orderId} not found.`));
        }
        if (!order.products.find(p => p.id === productId)) {
            return throwError(() => new Error(`Product with id ${productId} not found in order ${orderId}.`));
        }
        if (order.status === OrderStatus.Closed) {
            return throwError(() => new Error(`Cannot remove product from a closed order.`));
        }
        if (order.products.length === 0) {
            return throwError(() => new Error(`Cannot remove product from an order with no products.`));
        }
        const updatedProducts = order.products.filter(p => p.id !== productId);
        const updatedTotalPrice = updatedProducts.reduce((total, p) => total + p.price, 0);
        const updatedOrder = {...order, products: updatedProducts, totalPrice: updatedTotalPrice};
        const updatedOrders = this.orderSubject.value.map(o => o.id === order.id ? updatedOrder : o);
        this.orderSubject.next(updatedOrders);
        return of(updatedOrder);
    }

    closeOrder(orderId: number): Observable<ProductOrder> {
        const order = this.orderSubject.value.find(o => o.id === orderId);
        if (!order) {
            return throwError(() => new Error(`Order with id ${orderId} not found.`));
        }
        if (order.status === OrderStatus.Closed) {
            return throwError(() => new Error(`Order with id ${orderId} is already closed.`));
        }
        if (order.products.length === 0) {
            return throwError(() => new Error(`Cannot close an order with no products.`));
        }
        const updatedOrder = { ...order, status: OrderStatus.Closed };
        const updatedOrders = this.orderSubject.value.map(o => o.id === order.id ? updatedOrder : o);
        this.orderSubject.next(updatedOrders);
        return of(updatedOrder);
    }
}
