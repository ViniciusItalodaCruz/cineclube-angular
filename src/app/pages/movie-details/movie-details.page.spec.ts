import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { MovieDetails } from '@entities/movie';

import { MovieDetailsPage } from './movie-details.page';

describe('MovieDetailsPage', () => {
  let fixture: ComponentFixture<MovieDetailsPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;
  let paramMap: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  function createMovie(overrides: Partial<MovieDetails> = {}): MovieDetails {
    return {
      id: 550,
      title: 'Clube da Luta',
      original_title: 'Fight Club',
      original_language: 'en',
      overview: 'Um homem desiludido cria um clube de luta.',
      tagline: 'Mischief. Mayhem. Soap.',
      backdrop_path: '/fight-club-backdrop.jpg',
      poster_path: '/fight-club.jpg',
      release_date: '1999-10-15',
      runtime: 139,
      vote_average: 8.4,
      vote_count: 1000,
      genres: [{ id: 18, name: 'Drama' }],
      production_companies: [],
      production_countries: [],
      credits: {
        cast: [],
        crew: [],
      },
      videos: {
        results: [],
      },
      'watch/providers': {
        results: {},
      },
      release_dates: {
        results: [],
      },
      ...overrides,
    } as MovieDetails;
  }

  function render(): void {
    fixture.detectChanges();
  }

  function poster(): HTMLImageElement | null {
    const image = element.querySelector('.max-w-96 img');

    return image instanceof HTMLImageElement ? image : null;
  }

  beforeEach(async () => {
    paramMap = new BehaviorSubject(convertToParamMap({ id: '550' }));

    await TestBed.configureTestingModule({
      imports: [MovieDetailsPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap.asObservable(),
          },
        },
      ],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MovieDetailsPage);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the page', () => {
    render();
    httpTesting.expectOne('/api/movies/550').flush(createMovie());
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('loading', () => {
    it('should show the loading state while the movie is being requested', () => {
      render();

      const request = httpTesting.expectOne('/api/movies/550');

      expect(element.querySelector('app-loading')).not.toBeNull();
      expect(element.querySelector('app-info-section')).toBeNull();
      expect(poster()).toBeNull();

      request.flush(createMovie());
    });
  });

  describe('content', () => {
    it('should request the movie from the route id', () => {
      render();

      const request = httpTesting.expectOne('/api/movies/550');

      expect(request.request.method).toBe('GET');

      request.flush(createMovie());
    });

    it('should render the movie details, backdrop and poster', () => {
      render();

      httpTesting.expectOne('/api/movies/550').flush(createMovie());
      render();

      const section = element.querySelector('section');

      expect(element.querySelector('app-loading')).toBeNull();
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Clube da Luta');
      expect(element.textContent).toContain('Um homem desiludido cria um clube de luta.');
      expect(section?.getAttribute('style')).toContain(
        'https://image.tmdb.org/t/p/original/fight-club-backdrop.jpg',
      );
      expect(poster()?.getAttribute('src')).toBe(
        'https://image.tmdb.org/t/p/original/fight-club.jpg',
      );
      expect(poster()?.getAttribute('alt')).toBe('Clube da Luta');
    });

    it('should keep the current movie visible while the next one is loading', () => {
      render();
      httpTesting.expectOne('/api/movies/550').flush(createMovie());
      render();

      paramMap.next(convertToParamMap({ id: '155' }));
      render();

      const request = httpTesting.expectOne('/api/movies/155');

      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Clube da Luta');
      expect(element.querySelector('app-loading')).toBeNull();

      request.flush(createMovie({ id: 155, title: 'Batman' }));
    });

    it('should render the movie returned for the new id', () => {
      render();
      httpTesting.expectOne('/api/movies/550').flush(createMovie());
      render();

      paramMap.next(convertToParamMap({ id: '155' }));
      render();

      httpTesting.expectOne('/api/movies/155').flush(
        createMovie({
          id: 155,
          title: 'Batman',
          overview: 'Batman enfrenta o Coringa.',
          backdrop_path: '/batman-backdrop.jpg',
          poster_path: '/batman.jpg',
        }),
      );
      render();

      const section = element.querySelector('section');

      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Batman');
      expect(element.textContent).toContain('Batman enfrenta o Coringa.');
      expect(element.textContent).not.toContain('Clube da Luta');
      expect(section?.getAttribute('style')).toContain(
        'https://image.tmdb.org/t/p/original/batman-backdrop.jpg',
      );
      expect(poster()?.getAttribute('src')).toBe('https://image.tmdb.org/t/p/original/batman.jpg');
      expect(poster()?.getAttribute('alt')).toBe('Batman');
    });

    it('should not request the same movie twice', () => {
      render();
      httpTesting.expectOne('/api/movies/550').flush(createMovie());
      render();

      paramMap.next(convertToParamMap({ id: '550' }));
      render();

      httpTesting.expectNone('/api/movies/550');
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Clube da Luta');
    });
  });
});
