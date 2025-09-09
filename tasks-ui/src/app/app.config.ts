import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import Material from '@primeuix/themes/material';  // presets: aura, material, lara, nora
// import {  } from '@angular/platform-browser/animations';
import { provideAnimations } from '@angular/platform-browser/animations';




import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {customPreset, semantic} from './app.theme';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: Material,
        options: {
          darkModeSelector: false,
          semantic: semantic
        },
      },
    }),
    provideAnimations(),
  ]
};
