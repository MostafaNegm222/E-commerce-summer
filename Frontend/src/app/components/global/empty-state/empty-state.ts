import { Component, input } from '@angular/core';

/**
 * Small, clear placeholder for a page or list that has nothing to render.
 * The message says what is missing and what to do next, so a page is never blank.
 */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
})
export class EmptyState {
  icon = input('bi-inbox')
  title = input('Nothing here yet')
  message = input('')
}
