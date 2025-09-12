import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import aura from '@primeuix/themes/aura';  // presets: aura, material, lara, nora
// import {  } from '@angular/platform-browser/animations';
import { provideAnimations } from '@angular/platform-browser/animations';




import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {customPreset, semantic} from './app.theme';
import {NgxsModule} from '@ngxs/store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: aura,
        options: {
          darkModeSelector: false,
          // semantic: semantic
        },
      },
    }),
    provideAnimations(),
    importProvidersFrom(
      NgxsModule.forRoot([])
    )
  ]
};
