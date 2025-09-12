import {Component, OnInit, Inject} from '@angular/core';
import {Task, TaskService} from '../services/task-http.service';
import {BehaviorSubject, map, Observable} from 'rxjs';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import {Router} from '@angular/router';
import {TokenService} from '../services/token.service';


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
  isMobile$!: Observable<boolean>;

  constructor(
    private readonly taskService: TaskService,
    private breakpointObserver: BreakpointObserver,
    @Inject(DOCUMENT) private document: Document,
    private tokenService: TokenService,
  ) {}

  ngOnInit() {
    this.getTasks();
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
    this.getTasks();
  }

}
