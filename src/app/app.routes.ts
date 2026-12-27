import { Routes } from '@angular/router';
import { pages, services } from '../content.json';
import { projects } from '../generated.json';
import { Home } from './home/home';

const portfolio = () => import('./portfolio/portfolio').then((m) => m.Portfolio);
const service = () => import('./services/services').then((m) => m.Services);
const quote = () => import('./quote/quote').then((m) => m.Quote);
const info = () => import('./information/information').then((m) => m.Information);
export const routes: Routes = [
  ...pages.map((page) => ({
    path: page.slug,
    pathMatch: 'full' as const,
    data: { page },
    ...(page.slug === ''
      ? { component: Home }
      : {
          loadComponent: ['projects', 'residential', 'commercial'].includes(page.slug)
            ? portfolio
            : page.slug === 'our-services'
              ? service
              : ['project-contactform', 'worker-splashpage'].includes(page.slug)
                ? quote
                : info,
        }),
  })),
  ...services.map((item) => ({
    path: item.slug,
    loadComponent: service,
    data: {
      item,
      page: {
        slug: item.slug,
        heading: item.name,
        title: item.name + ' in Ottawa',
        intro: item.body,
      },
    },
  })),
  ...projects.map((project) => ({
    path: 'projects/' + project.slug,
    loadComponent: portfolio,
    data: {
      project,
      page: {
        slug: 'projects/' + project.slug,
        heading: project.name,
        title: project.name + ' | ' + project.area + ' Drywall Project',
        intro: project.body,
      },
    },
  })),
];
