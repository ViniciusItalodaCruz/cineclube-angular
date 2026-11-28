import { RouterLink } from '@angular/router';
import { afterNextRender, Component, computed, effect, input, signal } from '@angular/core';

import { Link } from '@/shared/ui/components/link/link';
import { SLIDER } from '../../constants/slider.constants';
import type { HeroSlide } from '../../models/hero-slide.model';

@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink, Link],
  templateUrl: './hero-slider.html',
})
export class HeroSlider {
  readonly slides = input.required<readonly HeroSlide[]>();
  readonly autoplayIntervalMs = input(SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS);

  private readonly selectedSlideIndex = signal(SLIDER.INITIAL_SLIDE_INDEX);
  private readonly hasRenderedInBrowser = signal(false);

  readonly activeSlideIndex = computed(() => {
    const totalSlides = this.slides().length;

    return totalSlides === 0 ? SLIDER.INITIAL_SLIDE_INDEX : this.selectedSlideIndex() % totalSlides;
  });

  readonly activeSlide = computed<HeroSlide | undefined>(
    () => this.slides()[this.activeSlideIndex()],
  );

  constructor() {
    afterNextRender(() => {
      this.hasRenderedInBrowser.set(true);
    });

    effect((onCleanup) => {
      if (!this.hasRenderedInBrowser()) return;

      const totalSlides = this.slides().length;
      const autoplayIntervalMs = this.autoplayIntervalMs();

      if (totalSlides < SLIDER.MIN_SLIDES_FOR_AUTOPLAY || autoplayIntervalMs <= 0) {
        return;
      }

      const nextSlideIndex = (this.activeSlideIndex() + 1) % totalSlides;

      const autoplayTimeoutId = setTimeout(() => {
        this.selectedSlideIndex.set(nextSlideIndex);
      }, autoplayIntervalMs);

      onCleanup(() => clearTimeout(autoplayTimeoutId));
    });
  }

  selectSlide(slideIndex: number): void {
    this.selectedSlideIndex.set(slideIndex);
  }
}
