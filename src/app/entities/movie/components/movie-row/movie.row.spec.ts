import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Movie } from '@/entities/movie/models/movie.model';

import { Direction, MovieRow } from './movie-row';

describe('MovieRow', () => {
  let fixture: ComponentFixture<MovieRow>;
  let element: HTMLElement;

  const title = 'Em alta nesta semana';

  function createMovies(count: number): Movie[] {
    return Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      title: `Movie ${index + 1}`,
      posterUrl: null,
    }));
  }

  function render(movies: readonly Movie[]): void {
    fixture.componentRef.setInput('title', title);
    fixture.componentRef.setInput('movies', movies);
    fixture.detectChanges();
  }

  function getButtons(): NodeListOf<HTMLButtonElement> {
    return element.querySelectorAll<HTMLButtonElement>('button');
  }

  function getRenderedTitles(): string[] {
    return Array.from(
      element.querySelectorAll('app-movie-card p span'),
      (movie) => movie.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieRow],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieRow);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(createMovies(5));

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should render the row title', () => {
      render(createMovies(5));

      expect(element.querySelector('h2')?.textContent?.trim()).toBe(title);
    });

    it('should provide an accessible section label', () => {
      render(createMovies(5));

      expect(element.querySelector('section')?.getAttribute('aria-label')).toBe(title);
    });

    it('should display an empty state when there are no movies', () => {
      render([]);

      expect(element.textContent).toContain('Não há filmes para exibir');
      expect(element.querySelector('ul')).toBeNull();
      expect(getButtons()).toHaveLength(0);
    });

    it.each([1, 2, 3, 4, 5])('should render all movies when there are %s movies', (count) => {
      render(createMovies(count));

      expect(element.querySelectorAll('app-movie-card')).toHaveLength(count);

      expect(element.textContent).not.toContain('Não há filmes para exibir');
    });

    it('should render a maximum of five movies', () => {
      render(createMovies(10));

      expect(element.querySelectorAll('app-movie-card')).toHaveLength(5);
    });

    it('should preserve the initial movie order', () => {
      render(createMovies(6));

      expect(getRenderedTitles()).toEqual(['Movie 1', 'Movie 2', 'Movie 3', 'Movie 4', 'Movie 5']);
    });
  });

  describe('navigation controls', () => {
    it.each([0, 1, 2])('should not render navigation controls with %s movies', (count) => {
      render(createMovies(count));

      expect(getButtons()).toHaveLength(0);
    });

    it('should render navigation controls with more than two movies', () => {
      render(createMovies(3));

      expect(getButtons()).toHaveLength(2);
    });

    it('should provide accessible labels for navigation buttons', () => {
      render(createMovies(6));

      const [previousButton, nextButton] = getButtons();

      expect(previousButton.getAttribute('aria-label')).toBe(`Filme anterior em ${title}`);

      expect(nextButton.getAttribute('aria-label')).toBe(`Próximo filme em ${title}`);
    });
  });

  describe('responsive classes', () => {
    it('should hide navigation controls on larger screens with three movies', () => {
      render(createMovies(3));

      const controls = getButtons()[0].parentElement;

      expect(controls?.classList).toContain('flex');
      expect(controls?.classList).toContain('sm:hidden');
      expect(controls?.classList).not.toContain('lg:hidden');
    });

    it.each([4, 5])('should hide navigation controls on desktop with %s movies', (count) => {
      render(createMovies(count));

      const controls = getButtons()[0].parentElement;

      expect(controls?.classList).toContain('flex');
      expect(controls?.classList).toContain('lg:hidden');
    });

    it('should display navigation controls on all screen sizes with more than five movies', () => {
      render(createMovies(6));

      const controls = getButtons()[0].parentElement;

      expect(controls?.classList).toContain('flex');
      expect(controls?.classList).not.toContain('sm:hidden');
      expect(controls?.classList).not.toContain('lg:hidden');
    });

    it('should apply responsive classes to movie items', () => {
      render(createMovies(5));

      const items = element.querySelectorAll('li');

      expect(items[0].classList).not.toContain('hidden');
      expect(items[1].classList).not.toContain('hidden');

      expect(items[2].classList).toContain('hidden');
      expect(items[2].classList).toContain('sm:block');

      expect(items[3].classList).toContain('hidden');
      expect(items[3].classList).toContain('lg:block');

      expect(items[4].classList).toContain('hidden');
      expect(items[4].classList).toContain('lg:block');
    });
  });

  describe('carousel navigation', () => {
    beforeEach(() => {
      render(createMovies(6));
    });

    it('should move to the next movie when clicking right', () => {
      const [, nextButton] = getButtons();

      nextButton.click();
      fixture.detectChanges();

      expect(getRenderedTitles()).toEqual(['Movie 2', 'Movie 3', 'Movie 4', 'Movie 5', 'Movie 6']);
    });

    it('should move to the previous movie when clicking left', () => {
      fixture.componentInstance.move(Direction.Right);
      fixture.detectChanges();

      const [previousButton] = getButtons();

      previousButton.click();
      fixture.detectChanges();

      expect(getRenderedTitles()).toEqual(['Movie 1', 'Movie 2', 'Movie 3', 'Movie 4', 'Movie 5']);
    });

    it('should wrap around when moving left from the first movie', () => {
      const [previousButton] = getButtons();

      previousButton.click();
      fixture.detectChanges();

      expect(getRenderedTitles()).toEqual(['Movie 6', 'Movie 1', 'Movie 2', 'Movie 3', 'Movie 4']);
    });

    it('should wrap around when moving right from the last movie', () => {
      fixture.componentInstance.move(Direction.Left);
      fixture.componentInstance.move(Direction.Right);
      fixture.detectChanges();

      expect(getRenderedTitles()).toEqual(['Movie 1', 'Movie 2', 'Movie 3', 'Movie 4', 'Movie 5']);
    });

    it('should return to the initial order after a complete rotation', () => {
      for (let index = 0; index < 6; index++) {
        fixture.componentInstance.move(Direction.Right);
      }

      fixture.detectChanges();

      expect(getRenderedTitles()).toEqual(['Movie 1', 'Movie 2', 'Movie 3', 'Movie 4', 'Movie 5']);
    });
  });

  describe('navigation limits', () => {
    it.each([0, 1])('should not move when there are only %s movies', (count) => {
      const movies = createMovies(count);

      render(movies);

      fixture.componentInstance.move(Direction.Right);
      fixture.componentInstance.move(Direction.Left);

      expect(fixture.componentInstance.visibleMovies()).toEqual(movies);
    });
  });

  describe('movie updates', () => {
    it('should reset the carousel position when movies change', () => {
      render(createMovies(6));

      fixture.componentInstance.move(Direction.Right);
      fixture.detectChanges();

      const newMovies = createMovies(6).map((movie) => ({
        ...movie,
        title: `New ${movie.title}`,
      }));

      render(newMovies);

      expect(getRenderedTitles()).toEqual([
        'New Movie 1',
        'New Movie 2',
        'New Movie 3',
        'New Movie 4',
        'New Movie 5',
      ]);
    });

    it('should display the empty state when movies are removed', () => {
      render(createMovies(5));
      render([]);

      expect(element.textContent).toContain('Não há filmes para exibir');
      expect(element.querySelectorAll('app-movie-card')).toHaveLength(0);
    });

    it('should update the title when input changes', () => {
      render(createMovies(5));

      fixture.componentRef.setInput('title', 'Agora no cinema');
      fixture.detectChanges();

      expect(element.querySelector('h2')?.textContent?.trim()).toBe('Agora no cinema');
    });
  });
});
