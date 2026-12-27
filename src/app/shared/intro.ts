import { Component, input } from '@angular/core';
import { Page } from '../page-seo';

@Component({ selector: 'app-intro', templateUrl: './intro.html' })
export class Intro {
  readonly page = input.required<Page>();
  readonly label = input('C&C Drywall · Ottawa');
}
