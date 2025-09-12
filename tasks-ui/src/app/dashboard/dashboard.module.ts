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



@NgModule({
  declarations: [DashboardComponent, TaskStatusComponent],
    imports: [
        CommonModule,
        RouterModule.forChild([
            {path: '', component: DashboardComponent},
        ]),
        TagModule,
        ProgressSpinnerModule,
        ButtonModule,
        TableModule,
        FormsModule,
        MenubarModule,
        Card,
        MenuComponent,
    ]
})
export class DashboardModule { }
