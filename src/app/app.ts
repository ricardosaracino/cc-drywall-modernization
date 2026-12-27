import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { PageSeo, socials } from './page-seo';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  host: { '(document:keydown.escape)': 'closeMenu()' },
})
export class App {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(PageSeo);
  readonly open = signal(false);
  readonly home = signal(true);
  readonly socials = socials;
  readonly links = [
    ['Services', '/our-services'],
    ['Residential', '/residential'],
    ['Commercial', '/commercial'],
    ['Our Work', '/projects'],
    ['About', '/about-us'],
  ];
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  toggleMenu() {
    if (this.open()) {
      this.closeMenu();
      return;
    }
    this.open.set(true);
    requestAnimationFrame(() => this.menu().nativeElement.querySelector('a')?.focus());
  }
  closeMenu() {
    if (this.open()) {
      this.open.set(false);
      this.menuButton().nativeElement.focus();
    }
  }
  activate() {
    const data = this.route.snapshot.firstChild?.data;
    if (data) {
      this.home.set(data['page'].slug === '');
      this.seo.update(data['page'], data['project'], data['item']);
    }
  }
}
