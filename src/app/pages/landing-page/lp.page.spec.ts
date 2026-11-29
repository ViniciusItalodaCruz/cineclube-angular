import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { Movie, TrendingMovie } from '@entities/movie';

import { LandingPage } from './lp.page';

describe('LandingPage', () => {
  let fixture: ComponentFixture<LandingPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;

  const trendingMovies: TrendingMovie[] = [
    {
      id: 550,
      title: 'Clube da Luta',
      overview: 'Um homem desiludido cria um clube de luta.',
      backdrop_path: '/fight-club.jpg',
      poster_path: '/fight-club-poster.jpg',
    },
    {
      id: 155,
      title: 'Batman',
      overview: 'Batman enfrenta o Coringa.',
      backdrop_path: null,
      poster_path: null,
    },
  ];

  const nowPlayingMovies: Movie[] = [
    {
      id: 272,
      title: 'Batman Begins',
      posterUrl: 'https://image.tmdb.org/t/p/w342/batman-begins.jpg',
    },
  ];

  function render(): void {
    fixture.detectChanges();
  }

  function flushLanding(trending = trendingMovies, nowPlaying = nowPlayingMovies): void {
    httpTesting.expectOne('/api/movies/trending').flush({ results: trending });
    httpTesting.expectOne('/api/movies/now-playing').flush({ results: nowPlaying });
    fixture.detectChanges();
  }

  function row(title: string): HTMLElement {
    const match = Array.from(element.querySelectorAll('app-movie-row')).find((item) =>
      item.textContent?.includes(title),
    );

    if (!(match instanceof HTMLElement)) {
      throw new Error(`Expected the "${title}" row to be rendered`);
    }

    return match;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LandingPage);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the page', () => {
    render();
    flushLanding();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('loading', () => {
    it('should show the loading state before the movies arrive', () => {
      render();

      expect(element.querySelector('app-loading')).not.toBeNull();
      expect(element.querySelector('app-hero-slider')).toBeNull();
      expect(element.querySelector('app-movie-row')).toBeNull();

      flushLanding();
    });

    it('should keep the loading state until both requests finish', () => {
      render();

      httpTesting.expectOne('/api/movies/trending').flush({ results: trendingMovies });
      fixture.detectChanges();

      expect(element.querySelector('app-loading')).not.toBeNull();
      expect(element.querySelector('app-hero-slider')).toBeNull();

      httpTesting.expectOne('/api/movies/now-playing').flush({ results: nowPlayingMovies });
      fixture.detectChanges();

      expect(element.querySelector('app-loading')).toBeNull();
    });
  });

  describe('content', () => {
    it('should render the hero and the movie rows', () => {
      render();
      flushLanding();

      expect(element.querySelector('app-hero-slider h1')?.textContent?.trim()).toBe(
        'Clube da Luta',
      );
      expect(element.querySelector('app-hero-slider img')?.getAttribute('src')).toBe(
        'https://image.tmdb.org/t/p/w1280/fight-club.jpg',
      );
      expect(row('Em alta nesta semana').textContent).toContain('Clube da Luta');
      expect(row('Em alta nesta semana').textContent).toContain('Batman');
      expect(row('Agora no cinema').textContent).toContain('Batman Begins');
    });

    it('should keep movies without a backdrop in the trending row only', () => {
      render();
      flushLanding();

      const hero = element.querySelector('app-hero-slider');

      expect(hero?.textContent).toContain('Clube da Luta');
      expect(hero?.textContent).not.toContain('Batman');
      expect(row('Em alta nesta semana').textContent).toContain('Batman');
      expect(row('Agora no cinema').textContent).not.toContain('Clube da Luta');
    });

    it('should render empty rows when there are no movies', () => {
      render();
      flushLanding([], []);

      expect(element.querySelector('app-hero-slider section')).toBeNull();
      expect(element.textContent?.match(/Não há filmes para exibir/g)).toHaveLength(2);
    });
  });
});
