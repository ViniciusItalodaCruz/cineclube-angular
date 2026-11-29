import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Logo } from './logo';

describe('Logo', () => {
  let fixture: ComponentFixture<Logo>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Logo],
    }).compileComponents();

    fixture = TestBed.createComponent(Logo);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the logo text', () => {
    const link = element.querySelector('a');

    expect(link?.textContent?.trim()).toBe('Cineclub.');
  });

  it('should link to the home page', () => {
    const link = element.querySelector('a');

    expect(link?.getAttribute('href')).toBe('/');
  });

  it('should apply default logo classes', () => {
    const text = element.querySelector('strong');

    expect(text?.classList).toContain('text-2xl');
    expect(text?.classList).toContain('font-bold');
    expect(text?.classList).toContain('text-white');
  });

  it('should render the dot with a red color class', () => {
    const dot = element.querySelector('strong:last-child');

    expect(dot?.textContent).toBe('.');
    expect(dot?.classList).toContain('text-red-600');
  });

  describe('custom classes', () => {
    it('should apply custom classes', () => {
      fixture.componentRef.setInput('className', 'uppercase tracking-wide');
      fixture.detectChanges();

      const text = element.querySelector('strong');

      expect(text?.classList).toContain('uppercase');
      expect(text?.classList).toContain('tracking-wide');
    });

    it('should update custom classes dynamically', () => {
      fixture.componentRef.setInput('className', 'uppercase');
      fixture.detectChanges();

      fixture.componentRef.setInput('className', 'lowercase');
      fixture.detectChanges();

      const text = element.querySelector('strong');

      expect(text?.classList).toContain('lowercase');
      expect(text?.classList).not.toContain('uppercase');
    });

    it('should remove custom classes when cleared', () => {
      fixture.componentRef.setInput('className', 'uppercase');
      fixture.detectChanges();

      fixture.componentRef.setInput('className', '');
      fixture.detectChanges();

      const text = element.querySelector('strong');

      expect(text?.classList).not.toContain('uppercase');
      expect(text?.classList).toContain('text-2xl');
      expect(text?.classList).toContain('font-bold');
    });
  });
});
