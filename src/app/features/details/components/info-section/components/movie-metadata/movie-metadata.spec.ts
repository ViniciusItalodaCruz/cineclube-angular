import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { MovieDetails, MovieReleaseDate } from '@entities/movie';

import { MovieMetadata } from './movie-metadata';

describe('MovieMetadata', () => {
  let fixture: ComponentFixture<MovieMetadata>;
  let element: HTMLElement;

  function createReleaseDate(certification: string): MovieReleaseDate {
    return {
      certification,
      iso_639_1: 'pt',
      note: '',
      release_date: '1999-10-15T00:00:00.000Z',
      type: 3,
    };
  }

  function createMovie(overrides: Partial<MovieDetails> = {}): MovieDetails {
    return {
      release_date: '1999-10-15',
      runtime: 139,
      vote_average: 8.433,
      vote_count: 1200,
      release_dates: {
        results: [
          {
            iso_3166_1: 'US',
            release_dates: [createReleaseDate('R')],
          },
          {
            iso_3166_1: 'BR',
            release_dates: [createReleaseDate('   '), createReleaseDate('16')],
          },
        ],
      },
      ...overrides,
    } as MovieDetails;
  }

  function render(movie: MovieDetails = createMovie()): void {
    fixture.componentRef.setInput('movie', movie);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieMetadata],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieMetadata);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rating', () => {
    it('should display the average rating with one decimal place', () => {
      render();

      expect(element.textContent).toContain('8.4');
      expect(element.textContent).toContain('/ 10');
    });

    it('should hide the rating when there are no votes', () => {
      render(
        createMovie({
          vote_count: 0,
          vote_average: 8.4,
        }),
      );

      expect(element.textContent).not.toContain('/ 10');
      expect(element.textContent).not.toContain('★');
    });
  });

  describe('release date', () => {
    it('should format the release date in Portuguese', () => {
      render();

      expect(element.textContent).toContain('15 de outubro de 1999');
    });

    it.each(['', null])('should hide the release date when it is %j', (releaseDate) => {
      render(
        createMovie({
          release_date: releaseDate as string,
        }),
      );

      expect(element.textContent).not.toContain('de');
    });
  });

  describe('runtime', () => {
    it.each([
      [139, '2h 19min'],
      [120, '2h'],
      [45, '45min'],
      [60, '1h'],
    ])('should format %s minutes as %s', (runtime, formattedRuntime) => {
      render(
        createMovie({
          runtime,
        }),
      );

      expect(element.textContent).toContain(formattedRuntime);
    });

    it.each([null, 0])('should hide the runtime when it is %j', (runtime) => {
      render(
        createMovie({
          runtime,
        }),
      );

      expect(element.textContent).not.toContain('min');
      expect(element.textContent).not.toContain('h');
    });
  });

  describe('certification', () => {
    it('should display the first Brazilian certification that is not blank', () => {
      render();

      const certification = element.querySelector('span.rounded-md');

      expect(certification?.textContent?.trim()).toBe('16');
    });

    it('should ignore certifications from other countries', () => {
      render(
        createMovie({
          release_dates: {
            results: [
              {
                iso_3166_1: 'US',
                release_dates: [createReleaseDate('R')],
              },
            ],
          },
        }),
      );

      expect(element.querySelector('span.rounded-md')).toBeNull();
    });

    it('should hide the certification when every Brazilian value is blank', () => {
      render(
        createMovie({
          release_dates: {
            results: [
              {
                iso_3166_1: 'BR',
                release_dates: [createReleaseDate(''), createReleaseDate('   ')],
              },
            ],
          },
        }),
      );

      expect(element.querySelector('span.rounded-md')).toBeNull();
    });
  });

  it('should update the metadata when the movie changes', () => {
    render();

    render(
      createMovie({
        release_date: '2008-07-18',
        runtime: 152,
        vote_average: 9,
        vote_count: 10,
        release_dates: {
          results: [
            {
              iso_3166_1: 'BR',
              release_dates: [createReleaseDate('14')],
            },
          ],
        },
      }),
    );

    expect(element.textContent).toContain('9.0');
    expect(element.textContent).toContain('18 de julho de 2008');
    expect(element.textContent).toContain('2h 32min');
    expect(element.querySelector('span.rounded-md')?.textContent?.trim()).toBe('14');
  });
});
