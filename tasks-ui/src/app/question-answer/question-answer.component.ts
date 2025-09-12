import { CommonModule } from '@angular/common';
import {
  Component, OnInit,
} from '@angular/core';
import { Card } from 'primeng/card';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Button} from 'primeng/button';
import {TaskService} from '../services/task-http.service';
import {MenuComponent} from '../menu-component/menu.component';
import {TokenService} from '../services/token.service';

@Component({
  selector: 'app-answering-page',
  standalone: true,
  imports: [CommonModule, Card, ReactiveFormsModule, Button, MenuComponent],
  templateUrl: './question-answer.component.html',
  styleUrls: ['./question-answer.component.scss'],
})
export class AnsweringPageComponent implements OnInit {
  taskForm!: FormGroup;
  constructor(
    private fb: FormBuilder,
    private readonly taskService: TaskService,
    private tokenService: TokenService,
    ) {}

  ngOnInit() {
    this.initTask();
    this.tokenService.applyTokens();
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const task = this.taskForm.value;
      const answer = this.taskForm.controls['answer'].value;
      this.taskService.submitTask(answer, task.taskId).subscribe(() => {
        this.initTask();
      });
    }
  }

  private generateTaskId(): string {
    return 'task-' + Math.random().toString(36).substring(2, 9);
  }

  initTask() {
    this.taskForm = this.fb.group({
      // answer field required, max 200 chars
      answer: ['', [Validators.required, Validators.maxLength(200)]],
      // taskId auto-generated in frontend (not shown in the form)
      taskId: [this.generateTaskId()]
    });
  }
}
