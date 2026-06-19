import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Header } from './components/header/header';
import { StatCards } from './components/stat-cards/stat-cards';
import { TaskCard } from './components/task-card/task-card';
import { AddTaskForm } from './components/add-task-form/add-task-form';
import { TaskControls } from './components/task-controls/task-controls';
import { TaskService } from './services/task.service';
import { Task, StatusFilter } from './models/task.model';

@Component({
  selector: 'app-root',
  imports: [Header, StatCards, TaskControls, AddTaskForm, TaskCard],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly taskService = inject(TaskService);

  /** Live task list from the service, exposed as a signal for the template. */
  readonly tasks = toSignal(this.taskService.tasks$, { initialValue: [] as Task[] });

  /** Set while the initial API request is in flight, to show a loading state. */
  readonly loading = signal(true);

  /** Current search query. Updated by the controls bar. */
  readonly searchTerm = signal('');

  /** Current status filter ('All' shows everything). Updated by the controls bar. */
  readonly statusFilter = signal<StatusFilter>('All');

  /**
   * Tasks after applying both the search term and the status filter.
   * Stat-card counts stay based on the full list; only the grid reacts here.
   */
  readonly filteredTasks = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const status = this.statusFilter();
    return this.tasks().filter((t) => {
      const matchesSearch = !term || t.title.toLowerCase().includes(term);
      const matchesStatus = status === 'All' || t.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  // Summary counts, recomputed automatically whenever the task list changes.
  readonly totalCount = computed(() => this.tasks().length);
  readonly pendingCount = computed(
    () => this.tasks().filter((t) => t.status === 'Pending').length,
  );
  readonly inProgressCount = computed(
    () => this.tasks().filter((t) => t.status === 'In Progress').length,
  );
  readonly completedCount = computed(
    () => this.tasks().filter((t) => t.status === 'Completed').length,
  );

  ngOnInit(): void {
    this.taskService.loadTasks().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  onStatusChange(status: StatusFilter): void {
    this.statusFilter.set(status);
  }
}
