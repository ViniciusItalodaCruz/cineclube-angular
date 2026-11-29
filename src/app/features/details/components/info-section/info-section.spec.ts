import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Cast, MovieDetails, MovieVideo } from '@entities/movie';

import { InfoSection } from './info-section';

describe('InfoSection', () => {
  let fixture: ComponentFixture<InfoSection>;
  let element: HTMLElement;

  function createCastMember(order: number): Cast {
    return {
      id: order,
      adult: false,
      gender: null,
      name: `Ator ${order + 1}`,
      original_name: `Ator ${order + 1}`,
      popularity: 1,
      profile_path: null,
      known_for_department: 'Acting',
      credit_id: `credit-${order + 1}`,
      cast_id: order,
      character: `Personagem ${order + 1}`,
      order,
    };
  }

  function createVideo(): MovieVideo {
    return {
      id: 'trailer-1',
      iso_639_1: 'pt',
      iso_3166_1: 'BR',
      name: 'Trailer oficial',
      key: 'fight-club-trailer',
      site: 'YouTube',
      size: 1080,
      type: 'Trailer',
      official: true,
      published_at: '1999-10-15T00:00:00.000Z',
    };
  }

  function createMovie(overrides: Partial<MovieDetails> = {}): MovieDetails {
    return {
      id: 550,
      title: 'Clube da Luta',
      original_title: 'Fight Club',
      original_language: 'en',
      overview: 'Um homem desiludido cria um clube de luta.',
      tagline: 'Mischief. Mayhem. Soap.',
      poster_path: '/fight-club.jpg',
      release_date: '1999-10-15',
      runtime: 139,
      vote_average: 8.4,
      vote_count: 1000,
      genres: [
        { id: 18, name: 'Drama' },
        { id: 53, name: 'Thriller' },
      ],
      production_companies: [
        {
          id: 1,
          name: 'Fox 2000 Pictures',
          logo_path: null,
          origin_country: 'US',
        },
      ],
      production_countries: [
        {
          iso_3166_1: 'US',
          name: 'United States of America',
        },
      ],
      credits: {
        cast: Array.from({ length: 15 }, (_, index) => createCastMember(index)),
        crew: [
          {
            id: 1,
            adult: false,
            gender: null,
            name: 'David Fincher',
            original_name: 'David Fincher',
            popularity: 1,
            profile_path: null,
            known_for_department: 'Directing',
            credit_id: 'director-1',
            department: 'Directing',
            job: 'Director',
          },
        ],
      },
      videos: {
        results: [createVideo()],
      },
      'watch/providers': {
        results: {
          BR: {
            link: 'https://www.justwatch.com/br/filme/clube-da-luta',
            flatrate: [
              {
                provider_id: 8,
                provider_name: 'Netflix',
                logo_path: '/netflix.jpg',
                display_priority: 1,
              },
            ],
          },
        },
      },
      release_dates: {
        results: [
          {
            iso_3166_1: 'BR',
            release_dates: [
              {
                certification: '16',
                iso_639_1: 'pt',
                note: '',
                release_date: '1999-10-15T00:00:00.000Z',
                type: 3,
              },
            ],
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

  function castNames(): string[] {
    return Array.from(element.querySelectorAll('app-movie-cast h3'), (name) => {
      return name.textContent?.trim() ?? '';
    });
  }

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [InfoSection],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoSection);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the details sections', () => {
    render();

    expect(element.querySelector('app-movie-header')).not.toBeNull();
    expect(element.querySelector('app-movie-metadata')).not.toBeNull();
    expect(element.querySelector('app-movie-genres')).not.toBeNull();
    expect(element.querySelector('app-movie-synopsis')).not.toBeNull();
    expect(element.querySelector('app-movie-production')).not.toBeNull();
    expect(element.querySelector('app-movie-cast')).not.toBeNull();
    expect(element.querySelector('app-movie-watch-providers')).not.toBeNull();
    expect(element.querySelector('app-movie-trailer')).not.toBeNull();
  });

  it('should pass the movie header data', () => {
    render();

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Clube da Luta');
    expect(element.textContent).toContain('Título original: Fight Club');
    expect(element.textContent).toContain('Favoritar');
  });

  it('should pass the movie metadata, genres, synopsis and production', () => {
    render();

    expect(element.textContent).toContain('8.4');
    expect(element.textContent).toContain('15 de outubro de 1999');
    expect(element.textContent).toContain('2h 19min');
    expect(element.textContent).toContain('16');
    expect(element.textContent).toContain('Drama');
    expect(element.textContent).toContain('Thriller');
    expect(element.textContent).toContain('"Mischief. Mayhem. Soap."');
    expect(element.textContent).toContain('Um homem desiludido cria um clube de luta.');
    expect(element.textContent).toContain('David Fincher');
    expect(element.textContent).toContain('inglês');
    expect(element.textContent).toContain('United States of America');
    expect(element.textContent).toContain('Fox 2000 Pictures');
  });

  it('should limit the cast to twelve people', () => {
    render();

    expect(castNames()).toHaveLength(12);
    expect(castNames()[0]).toBe('Ator 1');
    expect(castNames()[11]).toBe('Ator 12');
    expect(element.textContent).not.toContain('Ator 13');
  });

  it('should pass the watch providers and the trailer', () => {
    render();

    expect(element.querySelector('img')?.getAttribute('alt')).toBe('Netflix');
    expect(element.querySelector('app-movie-trailer a')?.getAttribute('href')).toBe(
      'https://www.youtube.com/watch?v=fight-club-trailer',
    );
  });

  it('should hide the trailer when the movie has no videos', () => {
    render(
      createMovie({
        videos: undefined,
      }),
    );

    expect(element.querySelector('app-movie-trailer a')).toBeNull();
    expect(element.textContent).not.toContain('Assistir ao trailer');
  });

  it('should update the rendered movie when the input changes', () => {
    render();

    render(
      createMovie({
        id: 155,
        title: 'Batman: O Cavaleiro das Trevas',
        original_title: 'The Dark Knight',
        overview: 'Batman enfrenta o Coringa.',
        tagline: '',
        genres: [{ id: 28, name: 'Ação' }],
      }),
    );

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Batman: O Cavaleiro das Trevas');
    expect(element.textContent).toContain('Título original: The Dark Knight');
    expect(element.textContent).toContain('Ação');
    expect(element.textContent).toContain('Batman enfrenta o Coringa.');
    expect(element.textContent).not.toContain('Drama');
  });
});
