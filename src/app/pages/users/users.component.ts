import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { User, CreateUser } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ErrorService } from '../../core/services/error.service';
import {
  noDoubleSpaces,
  noLeadingTrailingSpaces,
  noWhitespaceOnly,
  onlyLettersAndSpaces,
  noInjectionChars,
  usernameExistsValidator
} from '../../core/validators/custom-validators';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  loading = true;
  showModal = false;
  showDeleteModal = false;
  submitting = false;
  userToDelete: User | null = null;

  userForm!: FormGroup;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private errorService: ErrorService
  ) { }

  ngOnInit(): void {
    this.buildForm();
    this.loadUsers();
  }

  // Construye el formulario.
  // El validador asíncrono incluye el username del usuario logueado porque
  // GET /api/users excluye al usuario actual de la respuesta.
  buildForm(): void {
    // Obtener el username del usuario actualmente logueado
    const currentUsername = this.authService.getCurrentUser()?.username;

    this.userForm = new FormGroup({
      name: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(150),
        noWhitespaceOnly(),
        noDoubleSpaces(),
        noLeadingTrailingSpaces(),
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
      username: new FormControl(
        '',
        // Validadores síncronos
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-Z0-9_]+$/),
          noInjectionChars()
        ],
        // Validador asíncrono: también incluye el username del usuario logueado
        [usernameExistsValidator(() => this.userService.getExistingUsernames(currentUsername))]
      ),
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        noDoubleSpaces(),
        noInjectionChars()
      ])
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.loading = false;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.userForm.get(field);
    return !!(control?.invalid && control?.touched && !control?.pending);
  }

  // Devuelve true cuando el username es válido, fue tocado, y no está pendiente.
  isUsernameValid(): boolean {
    const control = this.userForm.get('username');
    return !!(control?.valid && control?.touched && !control?.pending && control?.value?.length >= 3);
  }

  formatDate(date: string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  openCreateModal(): void {
    this.userForm.reset();
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.userForm.reset();
  }

  onSubmitUser(): void {
    Object.keys(this.userForm.controls).forEach(key => {
      this.userForm.get(key)?.markAsTouched();
    });

    if (this.userForm.invalid || this.userForm.pending) return;

    this.submitting = true;
    const userData: CreateUser = {
      name: this.userForm.value.name!.trim(),
      lastname: this.userForm.value.lastname!.trim(),
      username: this.userForm.value.username!.trim(),
      password: this.userForm.value.password!.trim()
    };

    this.userService.createUser(userData).subscribe({
      next: () => {
        this.errorService.showSuccess('Usuario creado correctamente');
        this.closeModal();
        this.loadUsers();
        this.submitting = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.submitting = false;
      }
    });
  }

  confirmDelete(user: User): void {
    this.userToDelete = user;
    this.showDeleteModal = true;
  }

  deleteUser(): void {
    if (!this.userToDelete) return;
    this.submitting = true;

    this.userService.deleteUser(this.userToDelete.id).subscribe({
      next: () => {
        this.errorService.showSuccess('Usuario eliminado correctamente');
        this.showDeleteModal = false;
        this.userToDelete = null;
        this.loadUsers();
        this.submitting = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.submitting = false;
      }
    });
  }
}
