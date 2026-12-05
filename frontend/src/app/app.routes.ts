import { Routes } from '@angular/router';
import { Layout } from './components/layout/layout';
import { ProductCatalog } from './components/product-catalog/product-catalog';
import { Checkout } from './components/checkout/checkout';
import { AdminManagement } from './components/admin-management/admin-management';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { LoyaltyClub } from './components/loyalty-club/loyalty-club';
import { CustomStudio } from './components/custom-studio/custom-studio';
import { AiTryOn } from './components/ai-try-on/ai-try-on';
import { ProductDetails } from './components/product-details/product-details';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: ProductCatalog },
      { path: 'products/:id', component: ProductDetails },
      { path: 'checkout', component: Checkout },
      { path: 'loyalty', component: LoyaltyClub },
      { path: 'custom-studio', component: CustomStudio },
      { path: 'ai-try-on', component: AiTryOn },
      { path: 'admin', component: AdminManagement, canActivate: [adminGuard] },
    ],
  },
  { path: '**', redirectTo: '' },
];
