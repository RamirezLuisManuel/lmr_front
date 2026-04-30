import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ErrorService, AppError } from '../../core/services/error.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  // Ahora apunta a archivos externos
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css'
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: { id: number; message: string; type: string }[] = [];
  private counter = 0;
  private sub!: Subscription;

  constructor(private errorService: ErrorService) { }

  ngOnInit(): void {
    this.sub = this.errorService.errors$.subscribe((error: AppError) => {
      this.addToast(error.message, error.type);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  addToast(message: string, type: string): void {
    const id = ++this.counter;
    this.toasts.push({ id, message, type });

    setTimeout(() => {
      this.removeToast(id);
    }, 4000);
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
