import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { origin, pages, services } from '../content.json';
import { projects } from '../generated.json';

export type Page = (typeof pages)[number];
export type Project = (typeof projects)[number];
export type Service = (typeof services)[number];
export function photo(project: Project, index: number, variant?: 'covers' | 'thumbs') {
  const folder = '/gallery/' + project.slug + '/' + (variant ? variant + '/' : '');
  // Bypass cached 480px previews while retaining the original photo URLs.
  return folder + project.files[index] + (variant === 'thumbs' ? '?v=2' : '');
}
export const socials = [
  { name: 'Instagram', url: 'https://www.instagram.com/ccdrywallottawa/' },
  { name: 'Facebook', url: 'https://www.facebook.com/ccdrywallottawa' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@cc_drywall_ottawa' },
] as const;
@Injectable({ providedIn: 'root' })
export class PageSeo {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  update(page: Page, project?: Project, item?: Service) {
    const title = page.title + (page.slug ? ' | C&C Drywall' : '');
    const description =
      page.intro.length > 165 ? page.intro.slice(0, 159).replace(/\s+\S*$/, '') + '…' : page.intro;
    const url = origin + '/' + page.slug;
    const image =
      origin +
      (project
        ? photo(project, project.cover - 1)
        : item
          ? '/site/' + item.image + '.webp'
          : '/images/finishing.webp');
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    for (const [key, content] of Object.entries({
      title,
      description,
      url,
      image,
      type: 'website',
      locale: 'en_CA',
      site_name: 'C&C Drywall',
    })) {
      this.meta.updateTag({ property: 'og:' + key, content });
    }
    if (this.doc.querySelector('link[rel=canonical]')) {
      return;
    }
    const canonical = this.doc.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = url;
    this.doc.head.appendChild(canonical);
    const business = {
      '@type': 'HomeAndConstructionBusiness',
      '@id': origin + '/#business',
      name: 'C&C Drywall',
      url: origin + '/',
      telephone: '+16137901591',
      email: 'joe@ccdrywallottawa.com',
      logo: origin + '/images/cc-drywall.png',
      areaServed: ['Ottawa', 'Ottawa Valley', 'Kanata', 'Kemptville'],
      sameAs: socials.map((site) => site.url),
    };
    const schema = this.doc.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        business,
        {
          '@type': project ? 'ImageGallery' : 'WebPage',
          url,
          name: title,
          description,
          image,
          about: { '@id': business['@id'] },
        },
        ...(item
          ? [
              {
                '@type': 'Service',
                name: item.name,
                provider: { '@id': business['@id'] },
                areaServed: 'Ottawa',
                url,
              },
            ]
          : []),
      ],
    });
    this.doc.head.appendChild(schema);
  }
}
