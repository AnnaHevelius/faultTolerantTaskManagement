import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { Drawer } from 'primeng/drawer';

import { ButtonModule } from 'primeng/button';
// import { BrowserModule } from '@angular/platform-browser';
// import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    MenubarModule,
    Drawer,
    ButtonModule,
    // BrowserModule,
    // BrowserAnimationsModule,
  ],
  templateUrl: './app.module.html',
  styleUrl: './app.module.scss'
})
export class AppModule {
  items = [{
    label: 'Home',
    icon: 'pi pi-home'
  },
    {
      label: 'Features',
      icon: 'pi pi-star'
    },]
  visible4 = true;
  protected readonly title = signal('tasks-ui');

  go(somewhere: string) {
    console.log(somewhere);
  }
}
