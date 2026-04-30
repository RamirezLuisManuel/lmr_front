import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ErrorService } from '../../core/services/error.service';
import {
  noDoubleSpaces,
  noLeadingTrailingSpaces,
  noInjectionChars
} from '../../core/validators/custom-validators';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  // Ahora apunta a archivos externos en lugar de tener el template y estilos inline
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loading = false;

  loginForm = new FormGroup({
    username: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100),
      // Solo letras, números y guion bajo (sin espacios para username de login)
      Validators.pattern(/^[a-zA-Z0-9_]+$/),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      noInjectionChars()
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(200),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      noInjectionChars()
    ])
  });

  constructor(
    private authService: AuthService,
    private errorService: ErrorService,
    private router: Router
  ) { }

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    // Marcar todos los campos como touched para mostrar errores
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });

    if (this.loginForm.invalid) return;

    this.loading = true;
    const username = this.loginForm.value.username!.trim();
    const password = this.loginForm.value.password!.trim();

    this.authService.login(username, password).subscribe({
      next: () => {
        this.errorService.showSuccess('¡Bienvenido!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorService.handleError(err);
      }
    });
  }
}
