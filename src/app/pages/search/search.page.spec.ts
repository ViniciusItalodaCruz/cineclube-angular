import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import type { TestRequest } from '@angular/common/http/testing';
import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { MovieCard, type Movie, type SearchMoviesResponse } from '@entities/movie';

import { SearchPage } from './search.page';

@Component({
  selector: 'app-movie-card',
  template: `<p>{{ movie().title }}</p>`,
})
class MovieCardStub {
  readonly movie = input.required<Movie>();
}

describe('SearchPage', () => {
  let fixture: ComponentFixture<SearchPage>;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;
  let queryParamMap: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let route: ActivatedRoute;
  let navigate: Mock<Router['navigate']>;

  function createResponse(overrides: Partial<SearchMoviesResponse> = {}): SearchMoviesResponse {
    return {
      page: 1,
      totalPages: 3,
      totalResults: 2,
      results: [
        {
          id: 550,
          title: 'Clube da Luta',
          posterUrl: 'https://image.tmdb.org/t/p/w342/fight-club.jpg',
        },
        {
          id: 155,
          title: 'Batman',
          posterUrl: null,
        },
      ],
      ...overrides,
    };
  }

  function render(): void {
    fixture.detectChanges();
  }

  function searchFor(query: string, page?: string): void {
    queryParamMap.next(
      convertToParamMap({
        query,
        ...(page === undefined ? {} : { page }),
      }),
    );
    render();
  }

  function expectSearch(query: string, page: number): TestRequest {
    const request = httpTesting.expectOne(({ url }) => url === '/api/movies/search');

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('query')).toBe(query);
    expect(request.request.params.get('page')).toBe(String(page));

    return request;
  }

  beforeEach(async () => {
    queryParamMap = new BehaviorSubject(convertToParamMap({}));
    route = {
      queryParamMap: queryParamMap.asObservable(),
    } as ActivatedRoute;

    await TestBed.configureTestingModule({
      imports: [SearchPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: route,
        },
      ],
    })
      .overrideComponent(SearchPage, {
        remove: {
          imports: [MovieCard],
        },
        add: {
          imports: [MovieCardStub],
        },
      })
      .compileComponents();

    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true) as Mock<
      Router['navigate']
    >;
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SearchPage);
    element = fixture.nativeElement;
    render();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the page', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the page title', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Resultados da busca');
  });

  describe('idle', () => {
    it('should ask for a movie name when there is no query', () => {
      expect(element.textContent).toContain('Informe o nome de um filme para começar.');
      httpTesting.expectNone(({ url }) => url === '/api/movies/search');
    });

    it('should stay idle when the query is blank', () => {
      searchFor('   ');

      expect(element.textContent).toContain('Informe o nome de um filme para começar.');
      httpTesting.expectNone(({ url }) => url === '/api/movies/search');
    });
  });

  describe('search', () => {
    it('should show the loading state while the request is pending', () => {
      searchFor('  Clube da Luta  ', '2');

      const request = expectSearch('Clube da Luta', 2);

      expect(element.textContent).toContain('Buscando filmes...');

      request.flush(createResponse());
    });

    it('should render the results for the trimmed query', () => {
      searchFor('  Clube da Luta  ');

      expectSearch('Clube da Luta', 1).flush(createResponse({ totalResults: 24 }));
      render();

      expect(element.textContent).toContain('24 resultados para "Clube da Luta"');
      expect(element.textContent).toContain('Clube da Luta');
      expect(element.textContent).toContain('Batman');
      expect(element.querySelectorAll('app-movie-card')).toHaveLength(2);
    });

    it('should render the pagination for multiple pages', () => {
      searchFor('batman', '2');

      expectSearch('batman', 2).flush(
        createResponse({
          page: 2,
          totalPages: 4,
          totalResults: 40,
        }),
      );
      render();

      expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe('Paginação');
      expect(element.textContent).toContain('2 de 4');
    });

    it('should hide the pagination when there is only one page', () => {
      searchFor('batman');

      expectSearch('batman', 1).flush(
        createResponse({
          totalPages: 1,
        }),
      );
      render();

      expect(element.querySelector('nav')).toBeNull();
    });

    it('should show an empty state when nothing is found', () => {
      searchFor('filme inexistente');

      expectSearch('filme inexistente', 1).flush(
        createResponse({
          totalPages: 0,
          totalResults: 0,
          results: [],
        }),
      );
      render();

      expect(element.querySelector('h2')?.textContent?.trim()).toBe('Nenhum filme encontrado');
      expect(element.textContent).toContain('Não encontramos resultados para "filme inexistente".');
      expect(element.querySelector('app-movie-card')).toBeNull();
      expect(element.querySelector('nav')).toBeNull();
    });

    it('should show an error state when the request fails', () => {
      searchFor('batman');

      expectSearch('batman', 1).flush(null, {
        status: 500,
        statusText: 'Internal Server Error',
      });
      render();

      expect(element.querySelector('h2')?.textContent?.trim()).toBe(
        'Não foi possível realizar a busca',
      );
      expect(element.textContent).toContain(
        'Ocorreu um erro ao buscar os filmes. Tente novamente.',
      );
      expect(element.querySelector('app-movie-card')).toBeNull();
    });

    it('should recover from an error when the query changes', () => {
      searchFor('batman');
      expectSearch('batman', 1).flush(null, {
        status: 500,
        statusText: 'Internal Server Error',
      });
      render();

      searchFor('matrix');
      expectSearch('matrix', 1).flush(
        createResponse({
          results: [
            {
              id: 603,
              title: 'Matrix',
              posterUrl: null,
            },
          ],
          totalResults: 1,
        }),
      );
      render();

      expect(element.textContent).toContain('Matrix');
      expect(element.textContent).not.toContain('Não foi possível realizar a busca');
    });

    it('should ignore a repeated query and page', () => {
      searchFor('batman', '1');
      expectSearch('batman', 1).flush(createResponse());
      render();

      queryParamMap.next(convertToParamMap({ query: 'batman', page: '1', origin: 'header' }));
      render();

      httpTesting.expectNone(({ url }) => url === '/api/movies/search');
      expect(element.textContent).toContain('Clube da Luta');
    });

    it('should cancel the previous request when the query changes', () => {
      searchFor('batman');
      const firstRequest = expectSearch('batman', 1);

      searchFor('matrix');

      expect(firstRequest.cancelled).toBe(true);

      expectSearch('matrix', 1).flush(
        createResponse({
          results: [
            {
              id: 603,
              title: 'Matrix',
              posterUrl: null,
            },
          ],
          totalResults: 1,
        }),
      );
      render();

      expect(element.textContent).toContain('Matrix');
      expect(element.textContent).not.toContain('Batman');
    });
  });

  describe('page parameter', () => {
    it('should request the first page when the page parameter is missing', () => {
      searchFor('batman');

      expectSearch('batman', 1).flush(createResponse());
    });

    it.each([
      ['0', 1],
      ['-4', 1],
      ['501', 1],
      ['1.5', 1],
      ['abc', 1],
      ['1', 1],
      ['7', 7],
      ['500', 500],
    ])('should request page %s as %s', (page, expectedPage) => {
      searchFor('batman', page);

      expectSearch('batman', expectedPage).flush(createResponse());
    });
  });

  describe('pagination', () => {
    it('should open the next page while keeping the current query', () => {
      searchFor('  Clube da Luta  ', '1');
      expectSearch('Clube da Luta', 1).flush(createResponse());
      render();

      const nextButton = Array.from(element.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Próxima'),
      );

      nextButton?.click();

      expect(navigate).toHaveBeenCalledExactlyOnceWith([], {
        relativeTo: route,
        queryParams: {
          page: 2,
        },
        queryParamsHandling: 'merge',
      });
    });

    it('should open the previous page', () => {
      searchFor('batman', '2');
      expectSearch('batman', 2).flush(
        createResponse({
          page: 2,
          totalPages: 4,
        }),
      );
      render();

      const previousButton = Array.from(element.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Anterior'),
      );

      previousButton?.click();

      expect(navigate).toHaveBeenCalledExactlyOnceWith([], {
        relativeTo: route,
        queryParams: {
          page: 1,
        },
        queryParamsHandling: 'merge',
      });
    });
  });
});
