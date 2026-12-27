import { Component, input } from '@angular/core';
import { privacy } from '../../generated.json';
import { Page } from '../page-seo';
import { Intro } from '../shared/intro';

@Component({ selector: 'app-information', imports: [Intro], templateUrl: './information.html' })
export class Information {
  readonly page = input.required<Page>();
  readonly privacy = privacy;
  readonly faq = [
    [
      'How long will my drywall project take?',
      'We include a schedule in your quote. The number of rooms, the amount of finishing and drying time between coats all affect when the space is ready to paint.',
    ],
    [
      'Can I supply my own materials?',
      'We normally arrange delivery of the board and other materials. If you already have supplies, tell us before we price the work so we can adjust the estimate.',
    ],
    [
      'How do you protect the rest of my home?',
      'We plan a route for materials, protect floors and use dust barriers where needed. We sweep the work area and bag debris. We’ll agree on waste removal before work starts.',
    ],
    [
      'What happens if the plans change?',
      'Tell us what you would like to add or remove. Changes to the agreed scope are documented in a change order so you can review the effect on price and timing.',
    ],
    [
      'Can I get an estimate before I have a start date?',
      'Yes. Send the plans and your best estimate of timing. Once the work order is in place, give us at least a week’s notice to prepare for your job.',
    ],
  ];
}
