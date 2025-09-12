import { Task } from '../../interfaces/task.interface';

export class LoadTasks {
  static readonly type = '[Tasks] Load';
}

export class RefreshTasks {
  static readonly type = '[Tasks] Refresh';
}

export class SubmitTask {
  static readonly type = '[Tasks] Submit';
  constructor(public payload: { answer: string; taskId: string }) {}
}

export class UpdateTaskStatus {
  static readonly type = '[Tasks] Update Status';
  constructor(public payload: { taskId: string; status: 'Processed' | 'Failed' | 'Pending' }) {}
}
