import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InputSearch } from './input-search';

describe('InputSearch', () => {
  let fixture: ComponentFixture<InputSearch>;
  let element: HTMLElement;
  let navigate: ReturnType<typeof vi.fn>;

  function searchInput(): HTMLInputElement {
    const input = element.querySelector('input');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the search input to be rendered');
    }

    return input;
  }

  function searchForm(): HTMLFormElement {
    const form = element.querySelector('form');

    if (!(form instanceof HTMLFormElement)) {
      throw new Error('Expected the search form to be rendered');
    }

    return form;
  }

  function submit(value: string): void {
    searchInput().value = value;
    searchForm().requestSubmit();
  }

  beforeEach(async () => {
    navigate = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [InputSearch],
      providers: [
        {
          provide: Router,
          useValue: {
            navigate,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InputSearch);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should render the search field', () => {
      const input = searchInput();

      expect(input.type).toBe('text');
      expect(input.placeholder).toBe('Buscar filmes...');
    });

    it('should render an accessible submit button', () => {
      const button = element.querySelector('button');

      expect(button?.type).toBe('submit');
      expect(button?.getAttribute('aria-label')).toBe('Buscar filmes');
      expect(button?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('submit', () => {
    it('should navigate to the first page of results with the trimmed query', () => {
      submit('  Clube da Luta  ');

      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/busca'], {
        queryParams: {
          query: 'Clube da Luta',
          page: 1,
        },
      });
    });

    it('should prevent the default form submission', () => {
      const event = new Event('submit', {
        bubbles: true,
        cancelable: true,
      });
      const preventDefault = vi.spyOn(event, 'preventDefault');

      searchInput().value = 'Batman';
      searchForm().dispatchEvent(event);

      expect(preventDefault).toHaveBeenCalledOnce();
      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/busca'], {
        queryParams: {
          query: 'Batman',
          page: 1,
        },
      });
    });

    it.each(['', '   '])('should not navigate when the query is %j', (query) => {
      submit(query);

      expect(navigate).not.toHaveBeenCalled();
    });

    it('should preserve spaces inside the query', () => {
      submit('Homem de Ferro');

      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/busca'], {
        queryParams: {
          query: 'Homem de Ferro',
          page: 1,
        },
      });
    });
  });
});
