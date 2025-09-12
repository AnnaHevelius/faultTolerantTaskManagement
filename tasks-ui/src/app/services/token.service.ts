import {Inject, Injectable} from '@angular/core';
import {DOCUMENT} from '@angular/common';

export interface Task {
  taskId: string;
  answer: string;
  status: 'Pending' | 'Processed' | 'Failed';
  retries: number;
  errorMessage?: string;
}
@Injectable({
  providedIn: 'root',
})
export class TokenService {

  constructor(@Inject(DOCUMENT) private document: Document) {}

  applyTokens(): void {
    const r = this.document.documentElement.style;

    r.setProperty('--p-datatable-header-background', '#FFFFFF');   // header bg
    r.setProperty('--p-datatable-header-color', '#111827');        // header text
    r.setProperty('--p-datatable-header-border-color', '#E5E7EB'); // header bottom line

// body/gridlines
    r.setProperty('--p-datatable-row-background', '#FFFFFF');
    r.setProperty('--p-datatable-row-hover-background', '#F8FAFC');
    r.setProperty('--p-datatable-body-cell-border-color', '#EDEFF2');

// outer border color (needs a CSS rule below to become visible)
    r.setProperty('--p-datatable-border-color', '#E5E7EB');


    // header row styles
    r.setProperty('--p-datatable-header-cell-background', '#F9F9F9');
    r.setProperty('--p-datatable-column-title-font-weight', '400');
    r.setProperty('--p-datatable-header-cell-lg-padding', '7px 20px');


    r.setProperty('--p-datatable-body-cell-lg-padding', '24px');


    r.setProperty('--p-button-info-background', '#5061D0');
    r.setProperty('--p-button-info-border-color', 'none');
  }


}
