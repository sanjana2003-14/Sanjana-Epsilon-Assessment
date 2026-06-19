import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
  DestroyRef,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Task } from '../../models/task.model';

/**
 * Displays a single task as a card: title, a colour-coded status badge,
 * priority, assignee (with avatar initials) and due date.
 */
@Component({
  selector: 'app-task-card',
  imports: [DatePipe, MatIconModule, MatTooltipModule],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
})
export class TaskCard {
  private readonly destroyRef = inject(DestroyRef);

  task = input.required<Task>();

  /** Sequential display number shown as "#1", "#2", … (1-based). */
  index = input.required<number>();

  /** Reference to the title element, used to detect when it overflows 2 lines. */
  private readonly titleRef = viewChild<ElementRef<HTMLElement>>('titleRef');

  /** True when the title is clamped (taller than its visible 2-line box). */
  readonly isTitleTruncated = signal(false);

  constructor() {
    // Measure after first render, then re-check on resize so the tooltip only
    // appears when the title is actually clamped.
    afterNextRender(() => {
      this.updateTruncation();
      const el = this.titleRef()?.nativeElement;
      if (el) {
        const observer = new ResizeObserver(() => this.updateTruncation());
        observer.observe(el);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  private updateTruncation(): void {
    const el = this.titleRef()?.nativeElement;
    if (el) {
      this.isTitleTruncated.set(el.scrollHeight > el.clientHeight + 1);
    }
  }

  /** Initials for the avatar, e.g. "John Doe" -> "JD". */
  initials = computed(() => {
    const name = this.task().assignee.trim();
    const parts = name.split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  });

  /** CSS modifier class derived from the status, e.g. 'badge--in-progress'. */
  statusClass = computed(
    () => 'badge--' + this.task().status.toLowerCase().replace(/\s+/g, '-'),
  );

  /** CSS modifier class for the priority colour. */
  priorityClass = computed(() => 'priority--' + this.task().priority.toLowerCase());
}
