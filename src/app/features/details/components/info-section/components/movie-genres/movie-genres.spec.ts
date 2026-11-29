import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Genre } from '@entities/movie';

import { MovieGenres } from './movie-genres';

describe('MovieGenres', () => {
  let fixture: ComponentFixture<MovieGenres>;
  let element: HTMLElement;

  const genres: Genre[] = [
    { id: 18, name: 'Drama' },
    { id: 53, name: 'Thriller' },
  ];

  function render(nextGenres: Genre[]): void {
    fixture.componentRef.setInput('genres', nextGenres);
    fixture.detectChanges();
  }

  function genreNames(): string[] {
    return Array.from(element.querySelectorAll('span'), (genre) => genre.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieGenres],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieGenres);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(genres);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the genre names', () => {
    render(genres);

    expect(genreNames()).toEqual(['Drama', 'Thriller']);
    expect(element.classList.contains('hidden')).toBe(false);
  });

  it('should hide the component when there are no genres', () => {
    render([]);

    expect(element.querySelector('span')).toBeNull();
    expect(element.classList.contains('hidden')).toBe(true);
  });

  it('should update the genres when the input changes', () => {
    render(genres);

    render([{ id: 28, name: 'Ação' }]);

    expect(genreNames()).toEqual(['Ação']);
  });
});
