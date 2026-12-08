import { Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { LoginComponent } from './common/login/login-component/login-component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'master',
        children: [
          {
            path: 'roles',
            loadComponent: () =>
              import('./pages/master/roles/roles.component').then(
                (m) => m.RolesComponent,
              ),
          },
          {
            path: 'users',
            loadComponent: () =>
              import('./pages/master/users/users.component').then(
                (m) => m.UsersComponent,
              ),
          },
          {
            path: 'supporters',
            loadComponent: () =>
              import('./pages/master/supporters/supporters.component').then(
                (m) => m.SupportersComponent,
              ),
          },
          {
            path: 'layout-design',
            loadComponent: () =>
              import('./pages/master/layout-design/layout-design.component').then(
                (m) => m.LayoutDesignComponent,
              ),
          },
        ],
      },
      {
        path: 'data-feeding',
        children: [
          {
            path: 'top-banner',
            loadComponent: () =>
              import('./pages/data-feeding/top-banner/top-banner.component').then(
                (m) => m.TopBannerComponent,
              ),
          },
          {
            path: 'categories',
            loadComponent: () =>
              import('./pages/data-feeding/categories/categories.component').then(
                (m) => m.CategoriesComponent,
              ),
          },
          {
            path: 'sub-categories',
            loadComponent: () =>
              import(
                './pages/data-feeding/sub-categories/sub-categories.component'
              ).then((m) => m.SubCategoriesComponent),
          },
          {
            path: 'for-you',
            loadComponent: () =>
              import('./pages/data-feeding/for-you/for-you.component').then(
                (m) => m.ForYouComponent,
              ),
          },
          {
            path: 'best-moments',
            loadComponent: () =>
              import(
                './pages/data-feeding/best-moments/best-moments.component'
              ).then((m) => m.BestMomentsComponent),
          },
          {
            path: 'testimonials',
            loadComponent: () =>
              import(
                './pages/data-feeding/testimonials/testimonials.component'
              ).then((m) => m.TestimonialsComponent),
          },
          {
            path: 'supporter-list',
            loadComponent: () =>
              import(
                './pages/data-feeding/supporter-list/supporter-list.component'
              ).then((m) => m.SupporterListComponent),
          },
        ],
      },
      {
        path: 'events',
        children: [
          {
            path: 'ongoing-events',
            loadComponent: () =>
              import(
                './pages/events/ongoing-events/ongoing-events.component'
              ).then((m) => m.OngoingEventsComponent),
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
