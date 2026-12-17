import { OrderStatus } from "./order-status.enum";
import { Product } from "./product.model";

export interface ProductOrder {
    id: number;
    products: Product[];
    status: OrderStatus;
    totalPrice: number;
}