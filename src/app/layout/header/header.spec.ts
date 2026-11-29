import { Component, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterLink } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '@constants/storage';
import { FavoritesStore } from '@entities/favorite';
import { InputSearch } from '@features/search';

import { Header } from './header';

@Component({
  selector: 'app-input-search',
  template: '',
})
class InputSearchStub {}

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let element: HTMLElement;
  let favoritesCount: WritableSignal<number>;
  let prefersDark: boolean;

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(Header);
    element = fixture.nativeElement;

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  }

  function getThemeButton(): HTMLButtonElement | null {
    return element.querySelector('header button');
  }

  function getFavoritesBadge(): HTMLElement | null {
    return element.querySelector('app-link span');
  }

  beforeEach(async () => {
    favoritesCount = signal(0);
    prefersDark = false;

    localStorage.removeItem(STORAGE_KEYS.THEME);
    document.documentElement.classList.remove('dark');

    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: prefersDark,
        media: query,
      })),
    );

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        {
          provide: FavoritesStore,
          useValue: {
            count: favoritesCount,
          },
        },
      ],
    })
      .overrideComponent(Header, {
        remove: {
          imports: [InputSearch],
        },
        add: {
          imports: [InputSearchStub],
        },
      })
      .compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    localStorage.removeItem(STORAGE_KEYS.THEME);
    document.documentElement.classList.remove('dark');
  });

  describe('rendering', () => {
    it('should create the component', async () => {
      await render();

      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render a semantic header element', async () => {
      await render();

      expect(element.querySelector('header')).not.toBeNull();
    });

    it('should render the logo', async () => {
      await render();

      expect(element.querySelector('app-logo')).not.toBeNull();
    });

    it('should render the search component', async () => {
      await render();

      expect(element.querySelector('app-input-search')).not.toBeNull();
    });

    it('should render the theme toggle button', async () => {
      await render();

      expect(getThemeButton()).not.toBeNull();
    });
  });

  describe('navigation', () => {
    it('should link to the favorites page', async () => {
      await render();

      const link = fixture.debugElement.query(By.directive(RouterLink)).injector.get(RouterLink);

      expect(link.urlTree?.toString()).toBe('/favoritos');
    });
  });

  describe('favorites badge', () => {
    it('should not display the badge when there are no favorites', async () => {
      await render();

      expect(getFavoritesBadge()).toBeNull();
    });

    it.each([1, 5, 50, 99])(
      'should display the favorites count when there are %s favorites',
      async (count) => {
        favoritesCount.set(count);

        await render();

        expect(getFavoritesBadge()?.textContent?.trim()).toBe(String(count));
      },
    );

    it.each([100, 150, 999])('should display 99+ when there are %s favorites', async (count) => {
      favoritesCount.set(count);

      await render();

      expect(getFavoritesBadge()?.textContent?.trim()).toBe('99+');
    });

    it('should update the badge when the favorites count changes', async () => {
      await render();

      favoritesCount.set(10);
      fixture.detectChanges();

      expect(getFavoritesBadge()?.textContent?.trim()).toBe('10');

      favoritesCount.set(20);
      fixture.detectChanges();

      expect(getFavoritesBadge()?.textContent?.trim()).toBe('20');
    });

    it('should hide the badge when the favorites count becomes zero', async () => {
      favoritesCount.set(5);

      await render();

      favoritesCount.set(0);
      fixture.detectChanges();

      expect(getFavoritesBadge()).toBeNull();
    });
  });

  describe('theme initialization', () => {
    it('should use light theme when no preference is stored and system prefers light', async () => {
      prefersDark = false;

      await render();

      expect(document.documentElement.classList).not.toContain('dark');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo escuro');
    });

    it('should use dark theme when no preference is stored and system prefers dark', async () => {
      prefersDark = true;

      await render();

      expect(document.documentElement.classList).toContain('dark');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo claro');
    });

    it('should prioritize stored dark theme over system preference', async () => {
      prefersDark = false;

      localStorage.setItem(STORAGE_KEYS.THEME, 'dark');

      await render();

      expect(document.documentElement.classList).toContain('dark');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo claro');
    });

    it('should prioritize stored light theme over system preference', async () => {
      prefersDark = true;

      localStorage.setItem(STORAGE_KEYS.THEME, 'light');

      await render();

      expect(document.documentElement.classList).not.toContain('dark');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo escuro');
    });
  });

  describe('theme toggle', () => {
    it('should switch from light to dark theme', async () => {
      await render();

      getThemeButton()?.click();
      fixture.detectChanges();

      expect(document.documentElement.classList).toContain('dark');

      expect(localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo claro');
    });

    it('should switch from dark to light theme', async () => {
      localStorage.setItem(STORAGE_KEYS.THEME, 'dark');

      await render();

      getThemeButton()?.click();
      fixture.detectChanges();

      expect(document.documentElement.classList).not.toContain('dark');

      expect(localStorage.getItem(STORAGE_KEYS.THEME)).toBe('light');

      expect(getThemeButton()?.getAttribute('aria-label')).toBe('Modo escuro');
    });

    it('should support multiple theme changes', async () => {
      await render();

      getThemeButton()?.click();
      fixture.detectChanges();

      expect(localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');

      getThemeButton()?.click();
      fixture.detectChanges();

      expect(localStorage.getItem(STORAGE_KEYS.THEME)).toBe('light');

      expect(document.documentElement.classList).not.toContain('dark');
    });
  });
});
