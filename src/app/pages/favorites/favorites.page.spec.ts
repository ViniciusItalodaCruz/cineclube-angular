import { computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FavoritesStore, type FavoriteMovie } from '@entities/favorite';

import { FavoritesPage } from './favorites.page';

describe('FavoritesPage', () => {
  let fixture: ComponentFixture<FavoritesPage>;
  let element: HTMLElement;
  let movies: WritableSignal<FavoriteMovie[]>;
  let isReady: WritableSignal<boolean>;
  let remove: ReturnType<typeof vi.fn<(id: number) => void>>;

  const firstMovie: FavoriteMovie = {
    id: 550,
    title: 'Clube da Luta',
    posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
  };

  const secondMovie: FavoriteMovie = {
    id: 155,
    title: 'Batman',
    posterUrl: null,
  };

  function render(): void {
    fixture.detectChanges();
  }

  function exploreUrl(): string {
    const link = fixture.debugElement.query(By.css('app-link'));
    const urlTree = link.injector.get(RouterLink).urlTree;

    if (!urlTree) {
      throw new Error('Expected the explore link to create a URL');
    }

    return TestBed.inject(Router).serializeUrl(urlTree);
  }

  beforeEach(async () => {
    movies = signal<FavoriteMovie[]>([]);
    isReady = signal(false);
    remove = vi.fn<(id: number) => void>((id) => {
      movies.update((current) => current.filter((movie) => movie.id !== id));
    });

    await TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [
        provideRouter([]),
        {
          provide: FavoritesStore,
          useValue: {
            movies,
            count: computed(() => movies().length),
            isEmpty: computed(() => movies().length === 0),
            isReady,
            remove,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FavoritesPage);
    element = fixture.nativeElement;
  });

  it('should create the page', () => {
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the page title', () => {
    render();

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Meus favoritos');
  });

  describe('loading', () => {
    it('should show the loading state before favorites are ready', () => {
      movies.set([firstMovie]);
      render();

      expect(element.textContent).toContain('Carregando favoritos...');
      expect(element.textContent).not.toContain('filme');
      expect(element.querySelector('app-movie-card')).toBeNull();
      expect(element.textContent).not.toContain('Seus favoritos estão vazios');
    });
  });

  describe('empty state', () => {
    beforeEach(() => {
      isReady.set(true);
      render();
    });

    it('should show the empty count', () => {
      expect(element.textContent).toContain('0 filmes');
    });

    it('should explain that the list is empty', () => {
      expect(element.querySelector('h2')?.textContent?.trim()).toBe('Seus favoritos estão vazios');
      expect(element.textContent).toContain(
        'Adicione seus filmes preferidos aos favoritos e encontre todos eles em um só lugar.',
      );
      expect(element.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should link back to the home page', () => {
      expect(element.textContent).toContain('Explorar filmes');
      expect(exploreUrl()).toBe('/');
    });
  });

  describe('movie list', () => {
    beforeEach(() => {
      movies.set([firstMovie, secondMovie]);
      isReady.set(true);
      render();
    });

    it('should show the plural count', () => {
      expect(element.textContent).toContain('2 filmes');
      expect(element.textContent).not.toContain('Seus favoritos estão vazios');
    });

    it('should render one card per favorite movie', () => {
      const titles = Array.from(element.querySelectorAll('app-movie-card p span'), (title) => {
        return title.textContent?.trim();
      });

      expect(titles).toEqual(['Clube da Luta', 'Batman']);
    });

    it('should use the singular label when there is one movie', () => {
      movies.set([firstMovie]);
      render();

      expect(element.textContent).toContain('1 filme');
      expect(element.textContent).not.toContain('1 filmes');
    });

    it('should remove a movie from the list', () => {
      const button = element.querySelector('button');

      button?.click();
      render();

      expect(remove).toHaveBeenCalledExactlyOnceWith(firstMovie.id);
      expect(element.textContent).toContain('1 filme');
      expect(element.textContent).not.toContain('Clube da Luta');
      expect(element.textContent).toContain('Batman');
    });

    it('should show the empty state after the last movie is removed', () => {
      movies.set([firstMovie]);
      render();

      element.querySelector('button')?.click();
      render();

      expect(element.textContent).toContain('0 filmes');
      expect(element.textContent).toContain('Seus favoritos estão vazios');
      expect(element.querySelector('app-movie-card')).toBeNull();
    });
  });
});
