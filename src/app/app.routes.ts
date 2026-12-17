import { Routes } from '@angular/router';
import { ProductOrderListComponent } from './components/product-order-list/product-order-list.component';
import { ProductOrderViewComponent } from './components/product-order-view/product-order-view.component';

export const routes: Routes = [
    {path: '', redirectTo: 'product-orders', pathMatch: 'full'},
    { path: 'product-orders', component: ProductOrderListComponent },
    {path: 'product-orders/:id', component: ProductOrderViewComponent}
];
