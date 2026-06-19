import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import {
  Task,
  TaskStatus,
  TaskPriority,
  TodoApiResponse,
} from '../models/task.model';

/**
 * Central store + data access for tasks.
 *
 * Design choice: we hold the task list in a private `BehaviorSubject` and expose
 * it as a read-only `Observable` (`tasks$`). Components subscribe to `tasks$`
 * (via the `async` pipe), so when we add a task the UI updates automatically.
 * This is a simple, idiomatic RxJS state pattern — no external state library
 * needed for an app this size.
 *
 * `providedIn: 'root'` makes this a singleton shared across the whole app.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/todos';

  /** How many tasks to load — keeps the board readable and matches the mockup. */
  private readonly taskLimit = 20;

  /** The single source of truth for the task list. */
  private readonly tasksSubject = new BehaviorSubject<Task[]>([]);

  /** Public, read-only stream of tasks for components to subscribe to. */
  readonly tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  // Sample data used to "enrich" the API response, which only gives us
  // id / title / completed. We cycle through these so the board looks realistic.
  private readonly sampleAssignees = [
    'John Doe',
    'Alex Morgan',
    'Jordan Lee',
    'Sam Patel',
    'Taylor Kim',
  ];
  private readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High'];

  /**
   * Fetch the initial tasks from the API and push them into the store.
   * Returns the observable so a component could also react to load/error.
   */
  loadTasks(): Observable<Task[]> {
    return this.http.get<TodoApiResponse[]>(this.apiUrl).pipe(
      map((todos) => todos.slice(0, this.taskLimit).map((t) => this.mapTodoToTask(t))),
      tap((tasks) => this.tasksSubject.next(tasks)),
    );
  }

  /**
   * Append a new task to the end of the list.
   * We generate a new id from the current max so it stays unique.
   */
  addTask(task: Omit<Task, 'id'>): void {
    const current = this.tasksSubject.value;
    const nextId = current.length ? Math.max(...current.map((t) => t.id)) + 1 : 1;
    const newTask: Task = { id: nextId, ...task };
    this.tasksSubject.next([...current, newTask]);
  }

  /** Current snapshot of tasks (handy for non-reactive reads). */
  get currentTasks(): Task[] {
    return this.tasksSubject.value;
  }

  /**
   * Map a raw API todo into our richer Task model.
   * The API has no status/priority/assignee/dueDate, so we derive them
   * deterministically from the todo's id (stable across reloads).
   */
  private mapTodoToTask(todo: TodoApiResponse): Task {
    return {
      id: todo.id,
      title: this.toTitleCase(todo.title),
      status: this.deriveStatus(todo),
      priority: this.priorities[todo.id % this.priorities.length],
      assignee: this.sampleAssignees[todo.id % this.sampleAssignees.length],
      dueDate: this.deriveDueDate(todo.id),
    };
  }

  /** Completed todos -> 'Completed'; otherwise split between Pending / In Progress. */
  private deriveStatus(todo: TodoApiResponse): TaskStatus {
    if (todo.completed) {
      return 'Completed';
    }
    return todo.id % 2 === 0 ? 'In Progress' : 'Pending';
  }

  /** Spread due dates across the coming weeks so they look realistic. */
  private deriveDueDate(id: number): string {
    const base = new Date();
    base.setDate(base.getDate() + (id % 30)); // 0–29 days out
    return base.toISOString().split('T')[0]; // 'yyyy-mm-dd'
  }

  /** The API titles are all lowercase; capitalise the first letter of each word. */
  private toTitleCase(text: string): string {
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
