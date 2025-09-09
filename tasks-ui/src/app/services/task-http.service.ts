import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Task {
  taskId: string;
  answer: string;
  status: 'Pending' | 'Processed' | 'Failed';
  retries: number;
  errorMessage?: string;
}
@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiBase = environment.apiBaseUrl; // e.g. https://<api-id>.execute-api.us-east-1.amazonaws.com/dev

  constructor(private http: HttpClient) {}

  /**
   * Submit a task answer
   */
  submitTask(answer: string, taskId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiBase}/tasks`, {
      answer, taskId, mode: 'retry',
    },
      {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
        })
      });
  }

  /**
   * Fetch all tasks with their status
   */
  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.apiBase}/tasks`);
  }
}
