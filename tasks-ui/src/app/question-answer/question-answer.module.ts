import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule} from '@angular/router';
import {AnsweringPageComponent} from './question-answer.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: AnsweringPageComponent },
    ])
  ]
})
export class QuestionAnswerModule { }
