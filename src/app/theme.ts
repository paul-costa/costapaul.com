import { Injectable, signal } from '@angular/core';

export type ThemeName = 'dark' | 'light';

/**
 * The costa theme of the page. index.html sets data-theme on <html> from the visitor's system before the first
 * paint and keeps it in step; this mirrors it as a signal for what has to pass it on (the LLM monitor frame).
 */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly light = matchMedia('(prefers-color-scheme: light)');
  readonly name = signal<ThemeName>(this.light.matches ? 'light' : 'dark');

  constructor() {
    this.light.addEventListener('change', () => this.name.set(this.light.matches ? 'light' : 'dark'));
  }
}
