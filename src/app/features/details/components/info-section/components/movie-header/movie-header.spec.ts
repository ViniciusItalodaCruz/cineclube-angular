import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { FavoritesStore } from '@entities/favorite';

import { MovieHeader } from './movie-header';

describe('MovieHeader', () => {
  let fixture: ComponentFixture<MovieHeader>;
  let element: HTMLElement;
  let favoritesStore: FavoritesStore;

  function renderMovie(movie: {
    id: number;
    title: string;
    originalTitle: string;
    posterPath: string | null;
  }): void {
    fixture.componentRef.setInput('id', movie.id);
    fixture.componentRef.setInput('title', movie.title);
    fixture.componentRef.setInput('originalTitle', movie.originalTitle);
    fixture.componentRef.setInput('posterPath', movie.posterPath);
    fixture.detectChanges();
  }

  function favoriteButton(): HTMLButtonElement {
    const button = element.querySelector('button');

    if (!(button instanceof HTMLButtonElement)) {
      throw new Error('Expected the favorite button to be rendered');
    }

    return button;
  }

  function whenFavoritesReady(): void {
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [MovieHeader],
      providers: [FavoritesStore],
    }).compileComponents();

    favoritesStore = TestBed.inject(FavoritesStore);
    fixture = TestBed.createComponent(MovieHeader);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create the component', () => {
    renderMovie({
      id: 550,
      title: 'Clube da Luta',
      originalTitle: 'Fight Club',
      posterPath: '/fight-club.jpg',
    });

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should display the movie title', () => {
      renderMovie({
        id: 550,
        title: 'Clube da Luta',
        originalTitle: 'Fight Club',
        posterPath: '/fight-club.jpg',
      });

      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Clube da Luta');
    });

    it('should display the original title when it differs from the title', () => {
      renderMovie({
        id: 550,
        title: 'Clube da Luta',
        originalTitle: 'Fight Club',
        posterPath: '/fight-club.jpg',
      });

      expect(element.querySelector('p')?.textContent?.trim()).toBe('Título original: Fight Club');
    });

    it('should hide the original title when it matches the title', () => {
      renderMovie({
        id: 550,
        title: 'Fight Club',
        originalTitle: 'Fight Club',
        posterPath: '/fight-club.jpg',
      });

      expect(element.querySelector('p')).toBeNull();
    });

    it('should update the title when the input changes', () => {
      renderMovie({
        id: 550,
        title: 'Clube da Luta',
        originalTitle: 'Fight Club',
        posterPath: '/fight-club.jpg',
      });

      renderMovie({
        id: 155,
        title: 'Batman: O Cavaleiro das Trevas',
        originalTitle: 'The Dark Knight',
        posterPath: null,
      });

      expect(element.querySelector('h1')?.textContent?.trim()).toBe(
        'Batman: O Cavaleiro das Trevas',
      );
      expect(element.querySelector('p')?.textContent?.trim()).toBe(
        'Título original: The Dark Knight',
      );
    });
  });

  describe('favorite button', () => {
    const movie = {
      id: 550,
      title: 'Clube da Luta',
      originalTitle: 'Fight Club',
      posterPath: '/fight-club.jpg',
    };

    it('should enable the button after favorites are ready', () => {
      renderMovie(movie);
      whenFavoritesReady();

      expect(favoritesStore.isReady()).toBe(true);
      expect(favoriteButton().disabled).toBe(false);
      expect(favoriteButton().textContent).toContain('Favoritar');
      expect(favoriteButton().getAttribute('aria-pressed')).toBe('false');
      expect(element.querySelector('svg')?.getAttribute('fill')).toBe('none');
    });

    it('should add the movie to favorites', () => {
      renderMovie(movie);
      whenFavoritesReady();

      favoriteButton().click();
      fixture.detectChanges();

      expect(favoritesStore.movies()).toEqual([
        {
          id: 550,
          title: 'Clube da Luta',
          posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
        },
      ]);
      expect(favoriteButton().textContent).toContain('Favoritado');
      expect(favoriteButton().getAttribute('aria-pressed')).toBe('true');
      expect(element.querySelector('svg')?.getAttribute('fill')).toBe('currentColor');
    });

    it('should remove the movie from favorites when it is already favorited', () => {
      renderMovie(movie);
      whenFavoritesReady();

      favoriteButton().click();
      fixture.detectChanges();
      favoriteButton().click();
      fixture.detectChanges();

      expect(favoritesStore.movies()).toEqual([]);
      expect(favoriteButton().textContent).toContain('Favoritar');
      expect(favoriteButton().getAttribute('aria-pressed')).toBe('false');
      expect(element.querySelector('svg')?.getAttribute('fill')).toBe('none');
    });

    it('should store a null poster when the movie has no poster', () => {
      renderMovie({
        ...movie,
        posterPath: null,
      });
      whenFavoritesReady();

      favoriteButton().click();

      expect(favoritesStore.movies()).toEqual([
        {
          id: 550,
          title: 'Clube da Luta',
          posterUrl: null,
        },
      ]);
    });

    it('should hide the heart icon from assistive technologies', () => {
      renderMovie(movie);

      expect(element.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
