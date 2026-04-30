import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Sin token: redirigir al login inmediatamente
  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }


  // Cargar el perfil antes de permitir la navegación.
  if (!authService.getCurrentUser()) {
    return authService.getProfile().pipe(
      map(user => {
        authService.updateCurrentUser(user);
        return true;
      }),
      catchError(() => {
        // Si el token existe pero el perfil no carga, es inválido
        authService.clearTokens();
        router.navigate(['/login']);
        return of(false);
      })
    );
  }

  return true;
};
