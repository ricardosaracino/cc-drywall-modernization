import { Component, input } from '@angular/core';
import { about, tips } from '../../content.json';
import { privacy } from '../../generated.json';
import { Page } from '../page-seo';
import { ContactLinks } from '../shared/contact-links';
import { Intro } from '../shared/intro';
import { Questions } from '../shared/questions';

@Component({
  selector: 'app-information',
  imports: [ContactLinks, Intro, Questions],
  templateUrl: './information.html',
})
export class Information {
  readonly page = input.required<Page>();
  readonly privacy = privacy;
  readonly tips = tips;
  readonly about = about;
}
