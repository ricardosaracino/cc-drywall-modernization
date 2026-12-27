import { Component, input } from '@angular/core';
import { photo, Project, Service } from '../page-seo';

@Component({
  selector: 'app-cards',
  templateUrl: './cards.html',
  host: { class: 'tiles', '[class.services]': 'services().length > 0' },
})
export class Cards {
  readonly services = input<Service[]>([]);
  readonly projects = input<Project[]>([]);
  readonly photo = photo;
}
