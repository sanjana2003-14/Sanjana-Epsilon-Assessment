/**
 * The shape of a single task in the dashboard.
 *
 * We use string-literal union types (instead of plain `string`) for `status`
 * and `priority` so the compiler catches typos and only valid values can ever
 * be assigned. These same unions also drive the filter dropdown and the form.
 */

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

/** Status filter value: a real status or 'All' (no filter). */
export type StatusFilter = 'All' | TaskStatus;

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string; // ISO date string: 'yyyy-mm-dd'
}

/** All selectable statuses, reused by the filter dropdown and the add-task form. */
export const TASK_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];

/** All selectable priorities, reused by the add-task form. */
export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];

/**
 * Shape of a single item returned by the JSONPlaceholder /todos endpoint.
 * The API only gives us these four fields, so the service enriches the rest.
 */
export interface TodoApiResponse {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}
