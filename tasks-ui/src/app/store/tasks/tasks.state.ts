import { Injectable } from '@angular/core';
import { State, Action, Selector, StateContext } from '@ngxs/store';
import { tap, catchError, of } from 'rxjs';
import { TaskService } from '../../services/task-http.service';
import { LoadTasks, RefreshTasks, SubmitTask, UpdateTaskStatus } from './tasks.actions';
import {Task} from '../../interfaces/task.interface';

export interface TasksStateModel {
  items: Task[];
  loading: boolean;
  error?: string | null;
}

@State<TasksStateModel>({
  name: 'tasks',
  defaults: {
    items: [],
    loading: false,
    error: null,
  },
})
@Injectable()
export class TasksState {
  constructor(private taskService: TaskService) {}

  @Selector()
  static tasks(state: TasksStateModel) {
    return state.items;
  }

  @Selector()
  static loading(state: TasksStateModel) {
    return state.loading;
  }

  @Action(LoadTasks)
  load({ patchState }: StateContext<TasksStateModel>) {
    patchState({ loading: true, error: null });
    return this.taskService.getTasks().pipe(
      tap(items => {
        console.log(items);
        return patchState({items, loading: false})
      }),
      catchError(err => {
        patchState({ loading: false, error: err?.message ?? 'Failed to load tasks' });
        return of(null);
      })
    );
  }

  // Alias Refresh to Load to keep intent clear in components
  @Action(RefreshTasks)
  refresh(ctx: StateContext<TasksStateModel>) {
    return ctx.dispatch(new LoadTasks());
  }

  @Action(SubmitTask)
  submit({ getState, patchState }: StateContext<TasksStateModel>, { payload }: SubmitTask) {
    // optimistic insert (optional)
    const optimistic: Task = {
      taskId: payload.taskId,
      answer: payload.answer,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    } as Task;

    patchState({ items: [optimistic, ...getState().items] });

    return this.taskService.submitTask(payload.answer, payload.taskId).pipe(
      tap(() => {
        // On success you might re-load or just mark as processed:
        patchState({
          items: getState().items.map(t =>
            t.taskId === payload.taskId ? { ...t, status: 'Processed' } : t
          ),
        });
      }),
      catchError(err => {
        // mark failed on error
        patchState({
          items: getState().items.map(t =>
            t.taskId === payload.taskId ? { ...t, status: 'Failed' } : t
          ),
          error: err?.message ?? 'Submit failed',
        });
        return of(null);
      })
    );
  }

  @Action(UpdateTaskStatus)
  updateStatus({ getState, patchState }: StateContext<TasksStateModel>, { payload }: UpdateTaskStatus) {
    patchState({
      items: getState().items.map(t =>
        t.taskId === payload.taskId ? { ...t, status: payload.status } : t
      ),
    });
  }
}
