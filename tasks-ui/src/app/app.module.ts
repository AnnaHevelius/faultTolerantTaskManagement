import {Component, Inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {DOCUMENT} from '@angular/common';
import {NgxsModule} from '@ngxs/store';
import { NgxsLoggerPluginModule } from '@ngxs/logger-plugin';
import { NgxsReduxDevtoolsPluginModule } from '@ngxs/devtools-plugin';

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
