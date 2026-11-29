import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Cast } from '@entities/movie';

import { MovieCast } from './movie-cast';

describe('MovieCast', () => {
  let fixture: ComponentFixture<MovieCast>;
  let element: HTMLElement;

  function createCastMember(
    overrides: Partial<Cast> & Pick<Cast, 'name' | 'character' | 'order'>,
  ): Cast {
    return {
      id: overrides.order,
      adult: false,
      gender: null,
      original_name: overrides.name,
      popularity: 1,
      profile_path: '/profile.jpg',
      known_for_department: 'Acting',
      credit_id: `credit-${overrides.order}-${overrides.name}`,
      cast_id: overrides.order,
      ...overrides,
    };
  }

  function createCast(count: number): Cast[] {
    return Array.from({ length: count }, (_, index) =>
      createCastMember({
        name: `Ator ${index + 1}`,
        character: `Personagem ${index + 1}`,
        order: index,
        credit_id: `credit-${index + 1}`,
      }),
    );
  }

  function render(cast: Cast[], limit?: number): void {
    fixture.componentRef.setInput('cast', cast);

    if (limit !== undefined) {
      fixture.componentRef.setInput('limit', limit);
    }

    fixture.detectChanges();
  }

  function names(): string[] {
    return Array.from(element.querySelectorAll('h3'), (name) => name.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieCast],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieCast);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(createCast(2));

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should render the cast section', () => {
      render([
        createCastMember({
          name: 'Edward Norton',
          character: 'Narrador',
          order: 0,
        }),
      ]);

      expect(element.querySelector('h2')?.textContent?.trim()).toBe('Elenco principal');
      expect(names()).toEqual(['Edward Norton']);
      expect(element.textContent).toContain('Narrador');
      expect(element.classList.contains('hidden')).toBe(false);
    });

    it('should render the profile image', () => {
      render([
        createCastMember({
          name: 'Edward Norton',
          character: 'Narrador',
          order: 0,
          profile_path: '/edward.jpg',
        }),
      ]);

      const image = element.querySelector('img');

      expect(image?.getAttribute('src')).toBe('https://image.tmdb.org/t/p/w185/edward.jpg');
      expect(image?.getAttribute('alt')).toBe('Edward Norton');
      expect(image?.getAttribute('loading')).toBe('lazy');
    });

    it.each([null, ''])('should render the name initial when profile_path is %j', (profilePath) => {
      render([
        createCastMember({
          name: 'Edward Norton',
          character: 'Narrador',
          order: 0,
          profile_path: profilePath,
        }),
      ]);

      expect(element.querySelector('img')).toBeNull();
      expect(element.querySelector('.text-3xl')?.textContent?.trim()).toBe('E');
    });

    it('should hide the section when the cast is empty', () => {
      render([]);

      expect(element.querySelector('section')).toBeNull();
      expect(element.classList.contains('hidden')).toBe(true);
    });
  });

  describe('order and limit', () => {
    it('should sort the cast by billing order', () => {
      const cast = [
        createCastMember({ name: 'Terceiro', character: 'C', order: 2 }),
        createCastMember({ name: 'Primeiro', character: 'A', order: 0 }),
        createCastMember({ name: 'Segundo', character: 'B', order: 1 }),
      ];

      render(cast);

      expect(names()).toEqual(['Primeiro', 'Segundo', 'Terceiro']);
    });

    it('should keep the original relative order when the billing order is the same', () => {
      render([
        createCastMember({ name: 'Primeiro', character: 'A', order: 1, credit_id: 'a' }),
        createCastMember({ name: 'Segundo', character: 'B', order: 1, credit_id: 'b' }),
      ]);

      expect(names()).toEqual(['Primeiro', 'Segundo']);
    });

    it('should not mutate the original cast order', () => {
      const cast = [
        createCastMember({ name: 'Terceiro', character: 'C', order: 2 }),
        createCastMember({ name: 'Primeiro', character: 'A', order: 0 }),
      ];
      const originalOrder = cast.map(({ name }) => name);

      render(cast);

      expect(cast.map(({ name }) => name)).toEqual(originalOrder);
    });

    it('should show at most six people by default', () => {
      render(createCast(8));

      expect(fixture.componentInstance.limit()).toBe(6);
      expect(names()).toEqual(['Ator 1', 'Ator 2', 'Ator 3', 'Ator 4', 'Ator 5', 'Ator 6']);
    });

    it('should respect a custom limit', () => {
      render(createCast(5), 3);

      expect(names()).toEqual(['Ator 1', 'Ator 2', 'Ator 3']);
    });

    it('should show every person when the limit is greater than the cast', () => {
      render(createCast(2), 12);

      expect(names()).toEqual(['Ator 1', 'Ator 2']);
    });

    it('should hide the section when the limit is zero', () => {
      render(createCast(3), 0);

      expect(element.querySelector('section')).toBeNull();
      expect(element.classList.contains('hidden')).toBe(true);
    });

    it('should update the visible cast when the limit changes', () => {
      render(createCast(4), 1);

      fixture.componentRef.setInput('limit', 3);
      fixture.detectChanges();

      expect(names()).toEqual(['Ator 1', 'Ator 2', 'Ator 3']);
    });
  });
});
