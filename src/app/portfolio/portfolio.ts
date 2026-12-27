import { Component, computed, input, signal } from '@angular/core';
import { projects } from '../../generated.json';
import { Page, photo, Project } from '../page-seo';
import { Cards } from '../shared/cards';
import { Intro } from '../shared/intro';

@Component({
  host: { '(document:keydown.arrowLeft)': 'move(-1)', '(document:keydown.arrowRight)': 'move(1)' },
  selector: 'app-portfolio',
  imports: [Cards, Intro],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class Portfolio {
  readonly page = input.required<Page>();
  readonly project = input<Project>();
  readonly groups = [
    ['projects', 'All projects'],
    ['residential', 'Residential'],
    ['commercial', 'Commercial'],
  ];
  readonly filtered = computed(() =>
    projects.filter((p) => this.page().slug === 'projects' || p.category === this.page().slug),
  );
  readonly indexes = computed(() =>
    Array.from({ length: this.project()?.count ?? 0 }, (_, i) => i),
  );
  readonly current = signal<number | null>(null);
  readonly photo = photo;
  private start = 0;
  open(event: MouseEvent, dialog: HTMLDialogElement, index: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.current.set(index);
    dialog.showModal();
  }
  move(by: number) {
    const count = this.indexes().length;
    this.current.update((n) => (n === null ? null : (n + by + count) % count));
  }
  begin(event: TouchEvent) {
    this.start = event.changedTouches[0].clientX;
  }
  end(event: TouchEvent) {
    const dx = event.changedTouches[0].clientX - this.start;
    if (Math.abs(dx) > 60) {
      this.move(dx < 0 ? 1 : -1);
    }
  }
}
