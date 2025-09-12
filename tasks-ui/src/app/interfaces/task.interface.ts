export const TaskStatusMap = {
  processed: {
    text: 'Processed',
    style: 'green',
  },
  pending: {
    text: 'Pending',
    style: 'bluue',
  },
  failed: {
    text: 'Failed',
    style: 'red',
  },
}

export interface Task {
  taskId?: string;
  answer?: string;
  status?: 'Pending' | 'Processed' | 'Failed';
  retries?: number;
  errorMessage?: string;
}
