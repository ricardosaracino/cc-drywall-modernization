import { Component, signal } from '@angular/core';
import { about, faq, pages, services, tips } from '../../content.json';
import { projects } from '../../generated.json';
import { Cards } from '../shared/cards';
import { ContactLinks } from '../shared/contact-links';
import { Questions } from '../shared/questions';

@Component({
  selector: 'app-home',
  imports: [Cards, ContactLinks, Questions],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly services = services;
  readonly faq = faq;
  readonly tips = tips;
  readonly aboutPage = pages.find((page) => page.slug === 'about-us')!;
  readonly about = about;
  readonly featured = [projects[0], projects[2], projects[8]];
  readonly slides = [
    '/images/finishing.webp',
    '/site/818970_264843.webp',
    '/site/166177_612447.webp',
  ];
  readonly current = signal(0);
  move(step: number) {
    this.current.update((n) => (n + step + this.slides.length) % this.slides.length);
  }
}
