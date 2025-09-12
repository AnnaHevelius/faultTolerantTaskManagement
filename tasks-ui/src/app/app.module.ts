import {Component, Inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { Drawer } from 'primeng/drawer';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import {DOCUMENT} from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,

  ],
  templateUrl: './app.module.html',
  styleUrl: './app.module.scss'
})
export class AppModule {
  visible4 = true;
  constructor(
    @Inject(DOCUMENT) private document: Document) {
  }



}
