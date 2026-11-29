import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { WatchProvider, WatchProviders } from '@entities/movie';

import { MovieWatchProviders } from './movie-watch-providers';

describe('MovieWatchProviders', () => {
  let fixture: ComponentFixture<MovieWatchProviders>;
  let element: HTMLElement;

  function createProvider(id: number, name: string): WatchProvider {
    return {
      provider_id: id,
      provider_name: name,
      logo_path: `/${name.toLowerCase()}.jpg`,
      display_priority: id,
    };
  }

  const providers: WatchProviders = {
    results: {
      BR: {
        link: 'https://www.justwatch.com/br/filme/clube-da-luta',
        flatrate: [createProvider(8, 'Netflix'), createProvider(337, 'Disney Plus')],
        rent: [createProvider(2, 'Apple TV')],
        buy: [createProvider(3, 'Google Play Movies')],
        free: [createProvider(179, 'Pluto TV')],
        ads: [createProvider(613, 'Amazon Freevee')],
      },
      US: {
        link: 'https://www.justwatch.com/us/movie/fight-club',
        flatrate: [createProvider(1899, 'Max')],
      },
    },
  };

  function render(nextProviders: WatchProviders | undefined, country?: string): void {
    fixture.componentRef.setInput('providers', nextProviders);

    if (country !== undefined) {
      fixture.componentRef.setInput('country', country);
    }

    fixture.detectChanges();
  }

  function groupLabels(): string[] {
    return Array.from(element.querySelectorAll('h3'), (label) => label.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieWatchProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieWatchProviders);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(providers);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should use Brazil as the default country', () => {
    expect(fixture.componentInstance.country()).toBe('BR');
  });

  describe('rendering', () => {
    it('should render the available provider groups in order', () => {
      render(providers);

      expect(element.querySelector('h2')?.textContent?.trim()).toBe('Onde assistir');
      expect(groupLabels()).toEqual(['Streaming', 'Aluguel', 'Compra', 'Gratuito', 'Com anúncios']);
    });

    it('should render provider logos', () => {
      render(providers);

      const images = Array.from(element.querySelectorAll('img'));

      expect(images).toHaveLength(6);
      expect(images[0].getAttribute('src')).toBe('https://image.tmdb.org/t/p/w92/netflix.jpg');
      expect(images[0].getAttribute('alt')).toBe('Netflix');
      expect(images[0].getAttribute('title')).toBe('Netflix');
      expect(images[0].getAttribute('loading')).toBe('lazy');
    });

    it('should link to the availability page', () => {
      render(providers);

      const link = element.querySelector('a');

      expect(link?.getAttribute('href')).toBe('https://www.justwatch.com/br/filme/clube-da-luta');
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link?.textContent?.trim()).toBe('Consultar disponibilidade');
    });

    it('should credit JustWatch when providers are available', () => {
      render(providers);

      expect(element.textContent).toContain(
        'Informações de disponibilidade fornecidas por JustWatch.',
      );
    });

    it('should omit groups that have no providers', () => {
      render({
        results: {
          BR: {
            link: 'https://www.justwatch.com/br/filme/clube-da-luta',
            flatrate: [createProvider(8, 'Netflix')],
            rent: [],
          },
        },
      });

      expect(groupLabels()).toEqual(['Streaming']);
    });

    it('should hide the availability link when it is empty', () => {
      render({
        results: {
          BR: {
            link: '',
            flatrate: [createProvider(8, 'Netflix')],
          },
        },
      });

      expect(element.querySelector('a')).toBeNull();
      expect(groupLabels()).toEqual(['Streaming']);
    });
  });

  describe('empty state', () => {
    it('should show an empty state when the country has no providers', () => {
      render({
        results: {
          BR: {
            link: 'https://www.justwatch.com/br/filme/clube-da-luta',
          },
        },
      });

      expect(element.textContent).toContain(
        'Nenhuma plataforma de exibição encontrada para esta região.',
      );
      expect(element.querySelector('a')).toBeNull();
      expect(element.querySelector('img')).toBeNull();
    });

    it('should show an empty state when providers are missing', () => {
      render(undefined);

      expect(element.textContent).toContain(
        'Nenhuma plataforma de exibição encontrada para esta região.',
      );
    });

    it('should show an empty state when the selected country is absent', () => {
      render({
        results: {},
      });

      expect(element.textContent).toContain(
        'Nenhuma plataforma de exibição encontrada para esta região.',
      );
    });
  });

  describe('country', () => {
    it('should render providers for the selected country', () => {
      render(providers, 'US');

      expect(groupLabels()).toEqual(['Streaming']);
      expect(element.querySelector('img')?.getAttribute('alt')).toBe('Max');
      expect(element.querySelector('a')?.getAttribute('href')).toBe(
        'https://www.justwatch.com/us/movie/fight-club',
      );
    });

    it('should update the providers when the country changes', () => {
      render(providers);

      fixture.componentRef.setInput('country', 'US');
      fixture.detectChanges();

      expect(element.querySelector('img')?.getAttribute('alt')).toBe('Max');
      expect(element.textContent).not.toContain('Netflix');
    });
  });
});
