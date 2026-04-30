import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { UserProfile, Task } from '../../core/models';
import { ErrorService } from '../../core/services/error.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  // Ahora apunta a archivos externos
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  user: UserProfile | null = null;
  tasks: Task[] = [];
  recentTasks: Task[] = [];
  totalTasks = 0;
  highPriorityTasks = 0;
  normalTasks = 0;

  private subs: Subscription[] = [];

  constructor(
    private authService: AuthService,
    private taskService: TaskService,
    private errorService: ErrorService
  ) { }

  ngOnInit(): void {
    this.subs.push(
      this.authService.user$.subscribe(user => this.user = user)
    );
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.totalTasks = tasks.length;
        this.highPriorityTasks = tasks.filter(t => t.priority).length;
        this.normalTasks = tasks.filter(t => !t.priority).length;
        this.recentTasks = tasks.slice(0, 5);
      },
      error: (err) => this.errorService.handleError(err)
    });
  }
}
