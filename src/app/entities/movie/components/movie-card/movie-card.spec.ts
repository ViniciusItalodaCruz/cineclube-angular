import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MovieCard } from './movie-card';

describe('MovieCard', () => {
  let fixture: ComponentFixture<MovieCard>;
  let element: HTMLElement;

  const movie = {
    id: 550,
    title: 'Clube da Luta',
    posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieCard);
    element = fixture.nativeElement;

    fixture.componentRef.setInput('movie', movie);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should render the movie card', () => {
      expect(element.querySelector('article')).not.toBeNull();
    });

    it('should display the movie title', () => {
      const title = element.querySelector('p span');

      expect(title?.textContent?.trim()).toBe(movie.title);
    });

    it('should update the movie information when input changes', () => {
      fixture.componentRef.setInput('movie', {
        id: 155,
        title: 'Batman: O Cavaleiro das Trevas',
        posterUrl: null,
      });

      fixture.detectChanges();

      expect(element.querySelector('p span')?.textContent?.trim()).toBe(
        'Batman: O Cavaleiro das Trevas',
      );
    });
  });

  describe('poster', () => {
    it('should render the movie poster', () => {
      const image = element.querySelector('img');

      expect(image).not.toBeNull();
      expect(image?.getAttribute('src')).toBe(movie.posterUrl);
    });

    it('should enable lazy loading for the poster', () => {
      const image = element.querySelector('img');

      expect(image?.getAttribute('loading')).toBe('lazy');
    });

    it('should render the poster as a decorative image', () => {
      const image = element.querySelector('img');

      expect(image?.getAttribute('alt')).toBe('');
    });

    it.each([null, ''])('should render the fallback when posterUrl is %j', (posterUrl) => {
      fixture.componentRef.setInput('movie', {
        ...movie,
        posterUrl,
      });

      fixture.detectChanges();

      const fallback = element.querySelector('a svg');

      expect(element.querySelector('img')).toBeNull();
      expect(fallback).not.toBeNull();
      expect(fallback?.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('navigation', () => {
    it('should link to the movie details page', () => {
      const link = element.querySelector('a');

      expect(link?.getAttribute('href')).toBe('/filmes/550/detalhes');
    });

    it('should update the details link when movie changes', () => {
      fixture.componentRef.setInput('movie', {
        ...movie,
        id: 155,
      });

      fixture.detectChanges();

      const link = element.querySelector('a');

      expect(link?.getAttribute('href')).toBe('/filmes/155/detalhes');
    });
  });

  describe('remove button', () => {
    it('should not render the remove button by default', () => {
      expect(element.querySelector('button')).toBeNull();
    });

    it('should render the remove button when removable is true', () => {
      fixture.componentRef.setInput('removable', true);
      fixture.detectChanges();

      expect(element.querySelector('button')).not.toBeNull();
    });

    it('should hide the remove button when removable becomes false', () => {
      fixture.componentRef.setInput('removable', true);
      fixture.detectChanges();

      fixture.componentRef.setInput('removable', false);
      fixture.detectChanges();

      expect(element.querySelector('button')).toBeNull();
    });

    it('should provide an accessible label for the remove button', () => {
      fixture.componentRef.setInput('removable', true);
      fixture.detectChanges();

      const button = element.querySelector('button');

      expect(button?.getAttribute('aria-label')).toBe(`Remover ${movie.title} dos favoritos`);
    });

    it('should emit the movie id when clicking remove', () => {
      fixture.componentRef.setInput('removable', true);
      fixture.detectChanges();

      const removeSpy = vi.fn();
      fixture.componentInstance.remove.subscribe(removeSpy);

      const button = element.querySelector('button');

      button?.click();

      expect(removeSpy).toHaveBeenCalledExactlyOnceWith(movie.id);
    });

    it('should emit the updated movie id when movie changes', () => {
      fixture.componentRef.setInput('removable', true);
      fixture.componentRef.setInput('movie', {
        ...movie,
        id: 155,
      });

      fixture.detectChanges();

      const removeSpy = vi.fn();
      fixture.componentInstance.remove.subscribe(removeSpy);

      const button = element.querySelector('button');

      button?.click();

      expect(removeSpy).toHaveBeenCalledExactlyOnceWith(155);
    });
  });
});
