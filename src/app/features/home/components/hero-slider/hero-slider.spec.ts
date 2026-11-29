import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SLIDER } from '../../constants/slider.constants';
import type { HeroSlide } from '../../models/hero-slide.model';
import { HeroSlider } from './hero-slider';

describe('HeroSlider', () => {
  let fixture: ComponentFixture<HeroSlider>;
  let element: HTMLElement;

  const slides: HeroSlide[] = [
    {
      id: 550,
      title: 'Clube da Luta',
      overview: 'Um homem desiludido cria um clube de luta.',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/fight-club.jpg',
    },
    {
      id: 155,
      title: 'Batman: O Cavaleiro das Trevas',
      overview: '',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/dark-knight.jpg',
    },
    {
      id: 272,
      title: 'Batman Begins',
      overview: 'A origem do Batman.',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/batman-begins.jpg',
    },
  ];

  function render(nextSlides: readonly HeroSlide[], autoplayIntervalMs?: number): void {
    fixture.componentRef.setInput('slides', nextSlides);

    if (autoplayIntervalMs !== undefined) {
      fixture.componentRef.setInput('autoplayIntervalMs', autoplayIntervalMs);
    }

    fixture.detectChanges();
    TestBed.flushEffects();
    fixture.detectChanges();
  }

  function title(): string {
    return element.querySelector('h1')?.textContent?.trim() ?? '';
  }

  function indicatorButtons(): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll('button'));
  }

  function detailsUrl(): string {
    const link = fixture.debugElement.query(By.css('app-link'));
    const urlTree = link.injector.get(RouterLink).urlTree;

    expect(urlTree).not.toBeNull();

    return TestBed.inject(Router).serializeUrl(urlTree!);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroSlider],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroSlider);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create the component', () => {
    render(slides, 0);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should use the default autoplay interval', () => {
    expect(fixture.componentInstance.autoplayIntervalMs()).toBe(
      SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS,
    );
  });

  describe('rendering', () => {
    it('should render the first slide', () => {
      render(slides, 0);

      const image = element.querySelector('img');

      expect(element.querySelector('section')?.getAttribute('aria-label')).toBe(
        'Filmes em destaque',
      );
      expect(title()).toBe('Clube da Luta');
      expect(element.querySelector('p')?.textContent?.trim()).toBe(slides[0].overview);
      expect(image?.getAttribute('src')).toBe(slides[0].backdropUrl);
      expect(image?.getAttribute('alt')).toBe('');
      expect(element.textContent).toContain('Ver detalhes');
    });

    it('should hide the overview when it is empty', () => {
      render(slides, 0);

      indicatorButtons()[1].click();
      fixture.detectChanges();

      expect(title()).toBe('Batman: O Cavaleiro das Trevas');
      expect(element.querySelector('p')).toBeNull();
    });

    it('should hide the hero when there are no slides', () => {
      render([], 0);

      expect(element.querySelector('section')).toBeNull();
      expect(fixture.componentInstance.activeSlide()).toBeUndefined();
      expect(fixture.componentInstance.activeSlideIndex()).toBe(SLIDER.INITIAL_SLIDE_INDEX);
    });

    it('should update the slide when the input changes', () => {
      render([slides[0]], 0);

      render([slides[2]], 0);

      expect(title()).toBe('Batman Begins');
      expect(element.querySelector('img')?.getAttribute('src')).toBe(slides[2].backdropUrl);
    });
  });

  describe('navigation', () => {
    it('should link to the active movie details page', () => {
      render(slides, 0);

      expect(detailsUrl()).toBe('/filmes/550/detalhes');
    });

    it('should update the details link when another slide is selected', () => {
      render(slides, 0);

      indicatorButtons()[2].click();
      fixture.detectChanges();

      expect(detailsUrl()).toBe('/filmes/272/detalhes');
    });
  });

  describe('indicators', () => {
    it('should not render indicators when there is only one slide', () => {
      render([slides[0]], 0);

      expect(indicatorButtons()).toHaveLength(0);
    });

    it('should render one indicator per slide', () => {
      render(slides, 0);

      const buttons = indicatorButtons();

      expect(element.querySelector('[aria-label="Controles do carrossel"]')).not.toBeNull();
      expect(buttons).toHaveLength(3);
      expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
        'Exibir Clube da Luta',
        'Exibir Batman: O Cavaleiro das Trevas',
        'Exibir Batman Begins',
      ]);
      expect(buttons.every((button) => button.type === 'button')).toBe(true);
    });

    it('should mark the active indicator', () => {
      render(slides, 0);

      const buttons = indicatorButtons();
      const activeIndicator = buttons[0].querySelector('span');
      const inactiveIndicator = buttons[1].querySelector('span');

      expect(buttons[0].getAttribute('aria-current')).toBe('true');
      expect(buttons[1].hasAttribute('aria-current')).toBe(false);
      expect(activeIndicator?.classList.contains('w-7')).toBe(true);
      expect(activeIndicator?.classList.contains('bg-white')).toBe(true);
      expect(activeIndicator?.getAttribute('aria-hidden')).toBe('true');
      expect(inactiveIndicator?.classList.contains('w-2.5')).toBe(true);
      expect(inactiveIndicator?.classList.contains('bg-white/50')).toBe(true);
    });

    it('should select a slide when its indicator is clicked', () => {
      render(slides, 0);

      indicatorButtons()[2].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.activeSlideIndex()).toBe(2);
      expect(fixture.componentInstance.activeSlide()).toEqual(slides[2]);
      expect(title()).toBe('Batman Begins');
      expect(indicatorButtons()[2].getAttribute('aria-current')).toBe('true');
      expect(indicatorButtons()[0].hasAttribute('aria-current')).toBe(false);
    });

    it('should keep the selected position within the available slides', () => {
      render([slides[0], slides[1]], 0);

      fixture.componentInstance.selectSlide(5);
      fixture.detectChanges();

      expect(fixture.componentInstance.activeSlideIndex()).toBe(1);
      expect(title()).toBe('Batman: O Cavaleiro das Trevas');
    });
  });

  describe('autoplay', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    async function advance(intervalMs: number): Promise<void> {
      await vi.advanceTimersByTimeAsync(intervalMs);
      TestBed.flushEffects();
      fixture.detectChanges();
    }

    it('should advance to the next slide after the autoplay interval', async () => {
      render(slides);

      expect(title()).toBe('Clube da Luta');

      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

      expect(fixture.componentInstance.activeSlideIndex()).toBe(1);
      expect(title()).toBe('Batman: O Cavaleiro das Trevas');
    });

    it('should wrap around to the first slide after the last one', async () => {
      render([slides[0], slides[1]]);

      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);
      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

      expect(fixture.componentInstance.activeSlideIndex()).toBe(0);
      expect(title()).toBe('Clube da Luta');
    });

    it('should wait for the configured interval before advancing', async () => {
      render(slides, 1_000);

      await advance(999);

      expect(title()).toBe('Clube da Luta');

      await advance(1);

      expect(title()).toBe('Batman: O Cavaleiro das Trevas');
    });

    it.each([0, -1])('should not autoplay when the interval is %s', async (intervalMs) => {
      render(slides, intervalMs);

      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

      expect(fixture.componentInstance.activeSlideIndex()).toBe(0);
      expect(title()).toBe('Clube da Luta');
    });

    it('should not autoplay when there is only one slide', async () => {
      render([slides[0]]);

      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

      expect(fixture.componentInstance.activeSlideIndex()).toBe(0);
      expect(title()).toBe('Clube da Luta');
    });

    it('should continue from the manually selected slide', async () => {
      render(slides);

      indicatorButtons()[1].click();
      fixture.detectChanges();

      await advance(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

      expect(title()).toBe('Batman Begins');
    });
  });
});
