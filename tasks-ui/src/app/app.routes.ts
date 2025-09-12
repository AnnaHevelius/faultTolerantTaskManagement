import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./dashboard/dashboard.module').then(
        (m) => m.DashboardModule
      ),
  },
  {
    path: 'answer',
    loadChildren: () =>
      import('./question-answer/question-answer.module').then(
        (m) => m.QuestionAnswerModule
      ),
  },
];
