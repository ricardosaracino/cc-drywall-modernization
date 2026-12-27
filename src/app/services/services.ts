import { Component, input } from '@angular/core';
import { services } from '../../content.json';
import { Page, Service } from '../page-seo';
import { Cards } from '../shared/cards';
import { Intro } from '../shared/intro';

@Component({ selector: 'app-services', imports: [Cards, Intro], templateUrl: './services.html' })
export class Services {
  readonly item = input<Service>();
  readonly page = input.required<Page>();
  readonly services = services;
}
