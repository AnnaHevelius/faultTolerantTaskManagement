import {Component, Input} from '@angular/core';

@Component({
  selector: 'task-status',
  templateUrl: './task-status.component.html',
  styleUrls: ['./task-status.component.scss'],
  standalone: false,
})
export class TaskStatusComponent {
  @Input() label!: string;
}
