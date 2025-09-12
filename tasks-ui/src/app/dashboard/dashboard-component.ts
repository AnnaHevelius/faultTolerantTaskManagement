import {Component, OnInit, Inject} from '@angular/core';
import {TaskService} from '../services/task-http.service';
import {BehaviorSubject, map, Observable} from 'rxjs';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import {Router} from '@angular/router';
import {TokenService} from '../services/token.service';
import {Select, Store} from '@ngxs/store';
import {TasksState} from '../store/tasks/tasks.state';
import {LoadTasks, RefreshTasks} from '../store/tasks/tasks.actions';
import {Task} from '../interfaces/task.interface';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.scss',
  standalone: false,
})
export class DashboardComponent implements OnInit {
  tasks$!: Observable<Task[]>;
  loading$!: Observable<boolean>;

  tasksList$ = new BehaviorSubject<Task[]>([]);
  loading = false;
  isMobile$!: Observable<boolean>;

  constructor(
    private readonly taskService: TaskService,
    private breakpointObserver: BreakpointObserver,
    private store: Store,
    private tokenService: TokenService,
  ) {}

  ngOnInit() {
    this.tasks$  = this.store.select(TasksState.tasks);
    this.loading$ = this.store.select(TasksState.loading);


    this.store.dispatch(new LoadTasks());
    // this.getTasks();
    this.tokenService.applyTokens();


    this.isMobile$ = this.breakpointObserver.observe([Breakpoints.Handset])
      .pipe(
        map(result => {
          return result.matches
        }));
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
    // this.getTasks();
    this.store.dispatch(new RefreshTasks());
    this.tasks$?.subscribe(tasks => {
      console.log(tasks);
    })

  }

}
