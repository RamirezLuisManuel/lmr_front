import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginResponse, RefreshResponse, UserProfile } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly API_URL = `${environment.apiUrl}/api/auth`;
  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  private userSubject = new BehaviorSubject<UserProfile | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Si hay token, cargar perfil al iniciar
    if (this.getAccessToken()) {
      this.loadProfile();
    }
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, { username, password }).pipe(
      tap(response => {
        this.setCookie(this.ACCESS_TOKEN_KEY, response.access_token, 1);   // 1 hora
        this.setCookie(this.REFRESH_TOKEN_KEY, response.refresh_token, 168); // 7 días
        this.loadProfile();
      })
    );
  }

  refreshToken(): Observable<RefreshResponse> {
    const refreshToken = this.getRefreshToken();
    // El endpoint de refresh necesita el refresh_token como Bearer
    return this.http.post<RefreshResponse>(`${this.API_URL}/refresh`, {}, {
      headers: { 'Authorization': `Bearer ${refreshToken}` }
    }).pipe(
      tap(response => {
        this.setCookie(this.ACCESS_TOKEN_KEY, response.acces_token, 1);
        this.setCookie(this.REFRESH_TOKEN_KEY, response.refresh_token, 168);
      })
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/logout`, {}).pipe(
      tap(() => {
        this.clearTokens();
        this.userSubject.next(null);
        this.router.navigate(['/login']);
      })
    );
  }

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API_URL}/me`);
  }

  loadProfile(): void {
    this.getProfile().subscribe({
      next: (user) => this.userSubject.next(user),
      error: () => {
      }
    });
  }

  // Usar después de operaciones de edición de perfil para actualización inmediata.
  updateCurrentUser(partial: Partial<UserProfile>): void {
    const current = this.userSubject.value;
    if (current) {
      this.userSubject.next({ ...current, ...partial });
    }
  }

  getAccessToken(): string | null {
    return this.getCookie(this.ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return this.getCookie(this.REFRESH_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  clearTokens(): void {
    this.deleteCookie(this.ACCESS_TOKEN_KEY);
    this.deleteCookie(this.REFRESH_TOKEN_KEY);
    this.userSubject.next(null);
  }

  getCurrentUser(): UserProfile | null {
    return this.userSubject.value;
  }

  private setCookie(name: string, value: string, hours: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + hours * 60 * 60 * 1000);
    // En producción (HTTPS) se agrega el flag Secure para que el navegador
    // solo envíe la cookie por conexiones cifradas.
    const secureFlag = environment.production ? ';Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Strict${secureFlag}`;
  }

  private getCookie(name: string): string | null {
    const nameEQ = name + '=';
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    return null;
  }

  private deleteCookie(name: string): void {
    // Los atributos deben coincidir exactamente con los usados en setCookie
    // para que el navegador pueda identificar y eliminar la cookie correctamente.
    const secureFlag = environment.production ? ';Secure' : '';
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Strict${secureFlag}`;
  }
}
