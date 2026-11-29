import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Crew, MovieDetails, ProductionCompany, ProductionCountry } from '@entities/movie';

import { MovieProduction } from './movie-production';

describe('MovieProduction', () => {
  let fixture: ComponentFixture<MovieProduction>;
  let element: HTMLElement;

  function createCrewMember(name: string, job: string): Crew {
    return {
      id: name.length,
      adult: false,
      gender: null,
      name,
      original_name: name,
      popularity: 1,
      profile_path: null,
      known_for_department: job,
      credit_id: job + name,
      department: job,
      job,
    };
  }

  function createCompany(name: string): ProductionCompany {
    return {
      id: name.length,
      name,
      logo_path: null,
      origin_country: 'US',
    };
  }

  function createCountry(name: string, iso: string): ProductionCountry {
    return {
      iso_3166_1: iso,
      name,
    };
  }

  function createMovie(overrides: Partial<MovieDetails> = {}): MovieDetails {
    return {
      original_language: 'en',
      credits: {
        cast: [],
        crew: [
          createCrewMember('Jim Uhls', 'Screenplay'),
          createCrewMember('David Fincher', 'Director'),
          createCrewMember('Quentin Tarantino', 'Director'),
        ],
      },
      production_countries: [
        createCountry('United States of America', 'US'),
        createCountry('Germany', 'DE'),
      ],
      production_companies: [
        createCompany('Fox 2000 Pictures'),
        createCompany('Regency Enterprises'),
        createCompany('Linson Films'),
        createCompany('Extra Studio'),
      ],
      ...overrides,
    } as MovieDetails;
  }

  function render(movie: MovieDetails = createMovie()): void {
    fixture.componentRef.setInput('movie', movie);
    fixture.detectChanges();
  }

  function headings(): string[] {
    return Array.from(
      element.querySelectorAll('h3'),
      (heading) => heading.textContent?.trim() ?? '',
    );
  }

  function valueOf(heading: string): string | undefined {
    const headingsElements = Array.from(element.querySelectorAll('h3'));
    const match = headingsElements.find((item) => item.textContent?.trim() === heading);

    return match?.parentElement?.querySelector('p')?.textContent?.trim();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieProduction],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieProduction);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('directors', () => {
    it('should list only the directors in their original order', () => {
      render();

      expect(valueOf('Direção')).toBe('David Fincher, Quentin Tarantino');
    });

    it('should hide the directors when the crew has none', () => {
      render(
        createMovie({
          credits: {
            cast: [],
            crew: [createCrewMember('Jim Uhls', 'Screenplay')],
          },
        }),
      );

      expect(headings()).not.toContain('Direção');
    });

    it('should hide the directors when there is no crew', () => {
      render(
        createMovie({
          credits: undefined,
        }),
      );

      expect(headings()).not.toContain('Direção');
    });
  });

  describe('original language', () => {
    it('should display the original language in Portuguese', () => {
      render();

      expect(valueOf('Idioma original')).toBe('inglês');
    });

    it('should fall back when the original language is missing', () => {
      render(
        createMovie({
          original_language: '',
        }),
      );

      expect(valueOf('Idioma original')).toBe('Não informado');
    });

    it('should keep an unknown language code', () => {
      render(
        createMovie({
          original_language: 'xx',
        }),
      );

      expect(valueOf('Idioma original')).toBe('xx');
    });
  });

  describe('countries and companies', () => {
    it('should list the production countries', () => {
      render();

      expect(valueOf('País de produção')).toBe('United States of America, Germany');
    });

    it('should list at most three production companies', () => {
      render();

      expect(valueOf('Produção')).toBe('Fox 2000 Pictures, Regency Enterprises, Linson Films');
      expect(element.textContent).not.toContain('Extra Studio');
    });

    it('should hide countries and companies when they are empty', () => {
      render(
        createMovie({
          production_countries: [],
          production_companies: [],
        }),
      );

      expect(headings()).not.toContain('País de produção');
      expect(headings()).not.toContain('Produção');
      expect(headings()).toContain('Idioma original');
    });
  });
});
