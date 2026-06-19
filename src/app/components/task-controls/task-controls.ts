import { Component, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { TASK_STATUSES, StatusFilter } from '../../models/task.model';

export type { StatusFilter };

/**
 * The search + filter bar: a live search box and a status dropdown.
 *
 * Search uses a reactive FormControl whose value stream is debounced and
 * de-duplicated with RxJS so we filter smoothly while typing. The status
 * dropdown emits immediately on change. Both report up to the parent via
 * outputs; the parent owns the actual filtering.
 */
@Component({
  selector: 'app-task-controls',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
  ],
  templateUrl: './task-controls.html',
  styleUrl: './task-controls.scss',
})
export class TaskControls {
  /** Emits the trimmed search term whenever the user types (debounced). */
  readonly searchChange = output<string>();

  /** Emits the selected status whenever the dropdown changes. */
  readonly statusChange = output<StatusFilter>();

  /** Options shown in the dropdown. */
  readonly statusOptions: StatusFilter[] = ['All', ...TASK_STATUSES];

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<StatusFilter>('All', { nonNullable: true });

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(200), // wait for a pause in typing
        distinctUntilChanged(), // ignore no-op changes
        takeUntilDestroyed(), // auto-unsubscribe when destroyed
      )
      .subscribe((value) => this.searchChange.emit(value.trim()));

    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((status) => this.statusChange.emit(status));
  }
}
