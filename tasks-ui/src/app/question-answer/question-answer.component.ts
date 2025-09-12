import {
  Component, OnInit,
} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {TaskService} from '../services/task-http.service';;
import {TokenService} from '../services/token.service';
import {Store, Actions, ofActionDispatched, ofActionCompleted, ofActionErrored} from '@ngxs/store';
import {SubmitTask} from '../store/tasks/tasks.actions';
import {mapTo, merge, Observable, shareReplay, startWith} from 'rxjs';

@Component({
  selector: 'app-answering-page',
  standalone: false,
  templateUrl: './question-answer.component.html',
  styleUrls: ['./question-answer.component.scss'],
})
export class AnsweringPageComponent implements OnInit {
  taskForm!: FormGroup;
  submitLoading$!: Observable<boolean>;

  constructor(
    private fb: FormBuilder,
    private readonly taskService: TaskService,
    private tokenService: TokenService,
    private store: Store,
    private actions: Actions,
    ) {}

  ngOnInit() {
    this.initTask();
    this.tokenService.applyTokens();
    this.taskForm.patchValue({ taskId: this.generateTaskId() });

    this.submitLoading$ = merge(
      this.actions.pipe(ofActionDispatched(SubmitTask), mapTo(true)),
      this.actions.pipe(ofActionCompleted(SubmitTask), mapTo(false)),
      this.actions.pipe(ofActionErrored(SubmitTask), mapTo(false)),
    ).pipe(startWith(false), shareReplay(1));

  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const task = this.taskForm.value;
      const answer = this.taskForm.controls['answer'].value;

      this.store.dispatch(new SubmitTask({ answer, taskId:  task.taskId }));

      this.taskForm.reset({
        answer: '',
        taskId: this.generateTaskId(),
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
