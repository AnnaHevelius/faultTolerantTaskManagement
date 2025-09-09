import {Component, OnInit} from '@angular/core';
import {Task, TaskService} from '../services/task-http.service';
import {BehaviorSubject} from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.scss',
  standalone: false,
})
export class DashboardComponent implements OnInit {
  menuItems = [];
  tasksList$ = new BehaviorSubject<Task[]>([]);
  loading = false;

  constructor(private readonly taskService: TaskService) {}

  ngOnInit() {
    this.getTasks();
  }

  getTasks(): void {
    this.taskService.getTasks()
      .subscribe(tasks => {
      if(tasks) {
        this.tasksList$.next(tasks);
      }
    })
  }

  onRefresh() {
    this.getTasks();
  }

}
