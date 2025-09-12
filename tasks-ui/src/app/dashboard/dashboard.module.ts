import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule} from '@angular/router';
import {DashboardComponent} from './dashboard-component';
import { TagModule } from 'primeng/tag';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { FormsModule } from '@angular/forms';
import { MenubarModule } from 'primeng/menubar';
import {TaskStatusComponent} from './task-status/task-status.component';
import {Card} from "primeng/card";
import {MenuComponent} from '../menu-component/menu.component';
import { NgxsModule } from '@ngxs/store';
import { TasksState } from '../store/tasks/tasks.state';
import { BlockUIModule } from 'primeng/blockui';


@NgModule({
  declarations: [DashboardComponent, TaskStatusComponent],
    imports: [
        CommonModule,
        RouterModule.forChild([
            {path: '', component: DashboardComponent},
        ]),
      NgxsModule.forFeature([TasksState]),
      TagModule,
        ProgressSpinnerModule,
        ButtonModule,
        TableModule,
        FormsModule,
        MenubarModule,
        Card,
        MenuComponent,
      BlockUIModule,
    ]
})
export class DashboardModule { }
