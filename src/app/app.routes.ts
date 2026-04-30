import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Ruta pública: accesible siempre
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
  },
  // Rutas protegidas: requieren sesión activa
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'tasks',
    loadComponent: () => import('./pages/tasks/tasks.component').then(m => m.TasksComponent),
    canActivate: [authGuard]
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/users.component').then(m => m.UsersComponent),
    canActivate: [authGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authGuard]
  },
  // Ruta raíz: redirige al dashboard (authGuard decide si ir a login)
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  // Ruta 404: cualquier ruta desconocida redirige al dashboard (authGuard decide si ir a login)
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
