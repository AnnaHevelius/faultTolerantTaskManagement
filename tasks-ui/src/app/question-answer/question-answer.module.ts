import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule} from '@angular/router';
import {AnsweringPageComponent} from './question-answer.component';
import {NgxsModule} from '@ngxs/store';
import {TasksState} from '../store/tasks/tasks.state';
import {Card} from 'primeng/card';
import {ReactiveFormsModule} from '@angular/forms';
import {Button} from 'primeng/button';
import {MenuComponent} from '../menu-component/menu.component';
import {BlockUI, BlockUIModule} from 'primeng/blockui';
import {PrimeTemplate} from 'primeng/api';
import {ProgressSpinner} from 'primeng/progressspinner';

@NgModule({
  declarations: [AnsweringPageComponent],
  imports: [
    CommonModule, Card, ReactiveFormsModule, Button, MenuComponent,
    RouterModule.forChild([
      {path: '', component: AnsweringPageComponent},
    ]),
    NgxsModule.forFeature([TasksState]),
    BlockUI,
    PrimeTemplate,
    ProgressSpinner,
    BlockUIModule,
  ]

})
export class QuestionAnswerModule { }
