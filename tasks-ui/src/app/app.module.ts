import {Component, Inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {DOCUMENT} from '@angular/common';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    BlockUIModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './app.module.html',
  styleUrl: './app.module.scss'
})
  export class AppModule {
  constructor(
    @Inject(DOCUMENT) private document: Document) {
  }



}
