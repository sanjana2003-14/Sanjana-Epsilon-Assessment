import { Component, inject, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroupDirective,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TaskService } from '../../services/task.service';
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TaskStatus,
  TaskPriority,
} from '../../models/task.model';

/**
 * Reactive form for creating a new task.
 *
 * All fields are required; title also has a min length. The submit button is
 * disabled while the form is invalid, and per-field errors show via mat-error.
 * On submit we format the datepicker's Date into a 'yyyy-mm-dd' string and hand
 * the new task to the service, then reset the form to its defaults.
 */
@Component({
  selector: 'app-add-task-form',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './add-task-form.html',
  styleUrl: './add-task-form.scss',
})
export class AddTaskForm {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly snackBar = inject(MatSnackBar);

  /** Reference to the form directive so we can fully reset it (incl. submitted state). */
  private readonly formDir = viewChild.required(FormGroupDirective);

  readonly statuses = TASK_STATUSES;
  readonly priorities = TASK_PRIORITIES;

  /** Earliest selectable due date — today (past dates are disabled). */
  readonly today = new Date();

  /** Strongly-typed reactive form with validators on every control. */
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    status: ['Pending' as TaskStatus, Validators.required],
    priority: ['Medium' as TaskPriority, Validators.required],
    assignee: ['', Validators.required],
    dueDate: [null as Date | null, Validators.required],
  });

  onSubmit(): void {
    // Guard: if invalid, surface all errors and stop.
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.taskService.addTask({
      title: value.title.trim(),
      status: value.status,
      priority: value.priority,
      assignee: value.assignee.trim(),
      dueDate: this.formatDate(value.dueDate!),
    });

    // Confirmation toast.
    this.snackBar.open('Task added successfully', 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });

    // Reset through the directive so the form's `submitted` flag is cleared too,
    // otherwise the now-empty required fields would immediately show errors again.
    this.formDir().resetForm({
      title: '',
      status: 'Pending',
      priority: 'Medium',
      assignee: '',
      dueDate: null,
    });
  }

  /** Format a Date as a local 'yyyy-mm-dd' string (avoids UTC off-by-one). */
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
