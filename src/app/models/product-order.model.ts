import { Product } from "./product.model";

export interface ProductOrder {
    id: number;
    products: Product[];
    totalPrice: number;
}