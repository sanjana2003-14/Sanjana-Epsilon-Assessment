import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Row of four summary cards. Counts are passed in as signal inputs from the
 * parent so this component stays purely presentational ("dumb" component).
 */
@Component({
  selector: 'app-stat-cards',
  imports: [MatIconModule],
  templateUrl: './stat-cards.html',
  styleUrl: './stat-cards.scss',
})
export class StatCards {
  total = input.required<number>();
  pending = input.required<number>();
  inProgress = input.required<number>();
  completed = input.required<number>();
}
