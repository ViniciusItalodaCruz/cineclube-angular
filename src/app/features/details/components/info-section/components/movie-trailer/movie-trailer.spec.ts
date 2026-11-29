import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { MovieVideo } from '@entities/movie';

import { MovieTrailer } from './movie-trailer';

describe('MovieTrailer', () => {
  let fixture: ComponentFixture<MovieTrailer>;
  let element: HTMLElement;

  function createVideo(overrides: Partial<MovieVideo> = {}): MovieVideo {
    return {
      id: 'video-1',
      iso_639_1: 'en',
      iso_3166_1: 'US',
      name: 'Trailer',
      key: 'english-key',
      site: 'YouTube',
      size: 1080,
      type: 'Trailer',
      official: true,
      published_at: '1999-10-15T00:00:00.000Z',
      ...overrides,
    };
  }

  const portugueseTrailer = createVideo({
    id: 'pt-official',
    iso_639_1: 'pt',
    iso_3166_1: 'BR',
    key: 'portuguese-key',
    official: true,
  });

  const englishTrailer = createVideo({
    id: 'en-official',
    key: 'english-key',
    official: true,
  });

  const unofficialTrailer = createVideo({
    id: 'unofficial',
    key: 'unofficial-key',
    official: false,
    iso_639_1: 'pt',
  });

  function render(videos: MovieVideo[]): void {
    fixture.componentRef.setInput('videos', videos);
    fixture.detectChanges();
  }

  function trailerHref(): string | null {
    return element.querySelector('a')?.getAttribute('href') ?? null;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieTrailer],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieTrailer);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render([portugueseTrailer]);

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('trailer selection', () => {
    it('should prefer the official Brazilian YouTube trailer', () => {
      render([unofficialTrailer, englishTrailer, portugueseTrailer]);

      expect(trailerHref()).toBe('https://www.youtube.com/watch?v=portuguese-key');
      expect(element.textContent).toContain('Assistir ao trailer');
      expect(element.classList.contains('hidden')).toBe(false);
    });

    it('should fall back to the first official YouTube trailer', () => {
      render([unofficialTrailer, englishTrailer]);

      expect(trailerHref()).toBe('https://www.youtube.com/watch?v=english-key');
    });

    it('should fall back to the first YouTube trailer when none is official', () => {
      render([
        unofficialTrailer,
        createVideo({
          id: 'second-unofficial',
          key: 'second-key',
          official: false,
        }),
      ]);

      expect(trailerHref()).toBe('https://www.youtube.com/watch?v=unofficial-key');
    });

    it('should ignore videos that are not YouTube trailers', () => {
      render([
        createVideo({
          id: 'vimeo',
          site: 'Vimeo',
          key: 'vimeo-key',
          iso_639_1: 'pt',
        }),
        createVideo({
          id: 'teaser',
          type: 'Teaser',
          key: 'teaser-key',
          iso_639_1: 'pt',
        }),
        englishTrailer,
      ]);

      expect(trailerHref()).toBe('https://www.youtube.com/watch?v=english-key');
    });

    it('should open the trailer in a new tab', () => {
      render([portugueseTrailer]);

      const link = element.querySelector('a');

      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    });
  });

  describe('empty state', () => {
    it('should hide the component when there are no videos', () => {
      render([]);

      expect(element.querySelector('a')).toBeNull();
      expect(element.classList.contains('hidden')).toBe(true);
    });

    it('should hide the component when no video qualifies as a trailer', () => {
      render([
        createVideo({
          site: 'Vimeo',
          type: 'Trailer',
        }),
        createVideo({
          site: 'YouTube',
          type: 'Teaser',
        }),
      ]);

      expect(element.querySelector('a')).toBeNull();
      expect(element.classList.contains('hidden')).toBe(true);
    });

    it('should show the trailer when videos are added later', () => {
      render([]);

      render([portugueseTrailer]);

      expect(trailerHref()).toBe('https://www.youtube.com/watch?v=portuguese-key');
      expect(element.classList.contains('hidden')).toBe(false);
    });
  });
});
