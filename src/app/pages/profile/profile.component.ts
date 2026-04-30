import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { UserProfile, UpdateUser } from '../../core/models';
import { ErrorService } from '../../core/services/error.service';
import {
  noDoubleSpaces,
  noLeadingTrailingSpaces,
  noWhitespaceOnly,
  onlyLettersAndSpaces,
  noInjectionChars
} from '../../core/validators/custom-validators';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser: UserProfile | null = null;
  loading = true;
  submitting = false;

  private userSub!: Subscription;

  profileForm = new FormGroup({
    name: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(150),
      noWhitespaceOnly(),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      // Solo letras y espacios simples, sin números ni símbolos
      onlyLettersAndSpaces()
    ]),
    lastname: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(250),
      noWhitespaceOnly(),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      onlyLettersAndSpaces()
    ]),
    // Contraseña: opcional (si se deja vacía no se actualiza)
    password: new FormControl('', [
      Validators.minLength(3),
      Validators.maxLength(100),
      noDoubleSpaces(),
      noInjectionChars()
    ]),
    // Campo de confirmación: solo para validar en el frontend, no se envía
    passwordConfirm: new FormControl('')
  });

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private errorService: ErrorService
  ) { }

  ngOnInit(): void {
    this.userSub = this.authService.user$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        // Prellenar el formulario con los datos actuales
        this.profileForm.patchValue({
          name: user.name,
          lastname: user.lastname,
          password: '',
          passwordConfirm: ''
        });
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }

  isFieldInvalid(field: string): boolean {
    const control = this.profileForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  // Las contraseñas no coinciden si:
  // - Se escribió algo en password, Y
  // - passwordConfirm fue tocado, Y
  // - los valores son distintos
  isPasswordMismatch(): boolean {
    const pwd = this.profileForm.get('password')?.value;
    const confirm = this.profileForm.get('passwordConfirm');
    return !!(pwd && confirm?.touched && pwd !== confirm?.value);
  }

  getInitials(): string {
    if (!this.currentUser) return '';
    const first = this.currentUser.name?.charAt(0) || '';
    const last = this.currentUser.lastname?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  resetForm(): void {
    if (!this.currentUser) return;
    this.profileForm.patchValue({
      name: this.currentUser.name,
      lastname: this.currentUser.lastname,
      password: '',
      passwordConfirm: ''
    });
    this.profileForm.markAsPristine();
    this.profileForm.markAsUntouched();
  }

  onSubmit(): void {
    // Marcar todos como tocados para mostrar errores
    Object.keys(this.profileForm.controls).forEach(key => {
      this.profileForm.get(key)?.markAsTouched();
    });

    if (this.profileForm.invalid) return;

    // Verificar que las contraseñas coincidan si se proporcionó una nueva
    const password = this.profileForm.value.password;
    const passwordConfirm = this.profileForm.value.passwordConfirm;
    if (password && password !== passwordConfirm) return;

    if (!this.currentUser) return;

    this.submitting = true;

    // Solo enviar los campos que se van a actualizar (sin username)
    const updateData: UpdateUser = {
      name: this.profileForm.value.name!.trim(),
      lastname: this.profileForm.value.lastname!.trim()
    };

    // Incluir contraseña solo si se proporcionó una nueva
    if (password && password.trim().length > 0) {
      updateData.password = password.trim();
    }

    this.userService.updateUser(this.currentUser.id, updateData).subscribe({
      next: () => {
        this.errorService.showSuccess('Perfil actualizado correctamente');
        // Limpiar los campos de contraseña
        this.profileForm.patchValue({ password: '', passwordConfirm: '' });
        this.profileForm.markAsPristine();
        this.profileForm.markAsUntouched();

        // Actualizar inmediatamente el BehaviorSubject con los nuevos datos.
        this.authService.updateCurrentUser({
          name: updateData.name,
          lastname: updateData.lastname
        });

        this.submitting = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.submitting = false;
      }
    });
  }
}
