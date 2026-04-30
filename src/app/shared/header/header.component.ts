import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { UserProfile } from '../../core/models';
import { ErrorService } from '../../core/services/error.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  // Ahora apunta a archivos externos
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  user: UserProfile | null = null;
  menuOpen = false;
  private userSub!: Subscription;

  // True si hay token en cookie (incluso si el perfil aún no cargó)
  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  constructor(
    private authService: AuthService,
    private errorService: ErrorService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.userSub = this.authService.user$.subscribe(user => {
      this.user = user;
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }

  getInitials(): string {
    if (!this.user) return '';
    const first = this.user.name?.charAt(0) || '';
    const last = this.user.lastname?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.errorService.showSuccess('Sesión cerrada correctamente');
      },
      error: () => {
        // Limpiar tokens de todos modos
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      }
    });
  }
}
