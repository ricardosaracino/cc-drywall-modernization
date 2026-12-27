import { Component, signal } from '@angular/core';
import { services } from '../../content.json';
import { projects } from '../../generated.json';
import { Cards } from '../shared/cards';

@Component({
  selector: 'app-home',
  imports: [Cards],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly services = services.slice(0, 3);
  readonly featured = [projects[0], projects[2], projects[8]];
  readonly slides = [
    '/images/finishing.webp',
    '/site/221951_307334.webp',
    '/site/166177_612447.webp',
  ];
  readonly current = signal(0);
  readonly reviews = signal(false);
  move(step: number) {
    this.current.update((n) => (n + step + this.slides.length) % this.slides.length);
  }
}
