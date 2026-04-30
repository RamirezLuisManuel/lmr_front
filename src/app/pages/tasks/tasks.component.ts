import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { Task, CreateTask, UpdateTask } from '../../core/models';
import { ErrorService } from '../../core/services/error.service';
import {
  noDoubleSpaces,
  noLeadingTrailingSpaces,
  noWhitespaceOnly,
  noInjectionChars
} from '../../core/validators/custom-validators';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  // Ahora apunta a archivos externos
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.css'
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  loading = true;
  showModal = false;
  showDeleteModal = false;
  submitting = false;
  editingTask: Task | null = null;
  taskToDelete: Task | null = null;

  taskForm = new FormGroup({
    name: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100),
      noWhitespaceOnly(),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      noInjectionChars()
    ]),
    description: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(500),
      noWhitespaceOnly(),
      noDoubleSpaces(),
      noLeadingTrailingSpaces(),
      noInjectionChars()
    ]),
    priority: new FormControl(false, Validators.required)
  });

  constructor(
    private taskService: TaskService,
    private errorService: ErrorService
  ) { }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.loading = false;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.taskForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  openCreateModal(): void {
    this.editingTask = null;
    this.taskForm.reset({ priority: false });
    this.showModal = true;
  }

  openEditModal(task: Task): void {
    this.editingTask = task;
    this.taskForm.patchValue({
      name: task.name,
      description: task.description,
      priority: task.priority
    });
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingTask = null;
    this.taskForm.reset({ priority: false });
  }

  onSubmitTask(): void {
    Object.keys(this.taskForm.controls).forEach(key => {
      this.taskForm.get(key)?.markAsTouched();
    });

    if (this.taskForm.invalid) return;

    this.submitting = true;
    const formData = {
      name: this.taskForm.value.name!.trim(),
      description: this.taskForm.value.description!.trim(),
      priority: this.taskForm.value.priority!
    };

    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, formData).subscribe({
        next: () => {
          this.errorService.showSuccess('Tarea actualizada correctamente');
          this.closeModal();
          this.loadTasks();
          this.submitting = false;
        },
        error: (err) => {
          this.errorService.handleError(err);
          this.submitting = false;
        }
      });
    } else {
      this.taskService.createTask(formData).subscribe({
        next: () => {
          this.errorService.showSuccess('Tarea creada correctamente');
          this.closeModal();
          this.loadTasks();
          this.submitting = false;
        },
        error: (err) => {
          this.errorService.handleError(err);
          this.submitting = false;
        }
      });
    }
  }

  confirmDelete(task: Task): void {
    this.taskToDelete = task;
    this.showDeleteModal = true;
  }

  deleteTask(): void {
    if (!this.taskToDelete) return;
    this.submitting = true;

    this.taskService.deleteTask(this.taskToDelete.id).subscribe({
      next: () => {
        this.errorService.showSuccess('Tarea eliminada correctamente');
        this.showDeleteModal = false;
        this.taskToDelete = null;
        this.loadTasks();
        this.submitting = false;
      },
      error: (err) => {
        this.errorService.handleError(err);
        this.submitting = false;
      }
    });
  }
}
