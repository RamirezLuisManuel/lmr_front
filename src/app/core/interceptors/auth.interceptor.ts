import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Flag para evitar múltiples refresh simultáneos.
// Se resetea a false cuando el interceptor se recrea (nueva carga de página).
let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // No interceptar la petición de refresh (ya tiene su propio header)
  if (req.url.includes('/auth/refresh')) {
    return next(req);
  }

  // Agregar token de acceso a la petición
  const token = authService.getAccessToken();
  let authReq = req;

  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Solo intentar refresh si es 401, no es login, y no estamos ya refrescando
      if (error.status === 401 && !req.url.includes('/auth/login') && !isRefreshing) {
        isRefreshing = true;

        const refreshToken = authService.getRefreshToken();
        if (!refreshToken) {
          isRefreshing = false;
          authService.clearTokens();
          router.navigate(['/login']);
          return throwError(() => error);
        }

        return authService.refreshToken().pipe(
          switchMap(() => {
            isRefreshing = false;
            authService.loadProfile();

            // Reintentar la petición original con el nuevo token
            const newToken = authService.getAccessToken();
            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`
              }
            });
            return next(retryReq);
          }),
          catchError((refreshError) => {
            isRefreshing = false;
            authService.clearTokens();
            router.navigate(['/login']);
            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
