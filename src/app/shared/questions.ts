import { Component, input } from '@angular/core';
import { faq, tips } from '../../content.json';

@Component({ selector: 'app-questions', templateUrl: './questions.html' })
export class Questions {
  readonly questions = input([...faq, ...tips]);
}
