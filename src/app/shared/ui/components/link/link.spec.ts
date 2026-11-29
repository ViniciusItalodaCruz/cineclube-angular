import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Link } from './link';

@Component({
  imports: [Link],
  template: `
    <app-link>
      <span>Ver detalhes</span>
    </app-link>
  `,
})
class LinkTestHost {}

describe('Link', () => {
  let fixture: ComponentFixture<Link>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Link, LinkTestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(Link);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should render the link component', () => {
    const hostFixture = TestBed.createComponent(LinkTestHost);
    hostFixture.detectChanges();

    const link = hostFixture.nativeElement.querySelector('app-link');

    expect(link).not.toBeNull();
    expect(link.tagName).toBe('APP-LINK');
  });

  it('should apply base classes', () => {
    expect(element.classList).toContain('inline-flex');
    expect(element.classList).toContain('items-center');
    expect(element.classList).toContain('justify-center');
    expect(element.classList).toContain('rounded-lg');
  });

  it('should apply primary variant by default', () => {
    expect(element.classList).toContain('bg-red-600');
    expect(element.classList).toContain('hover:bg-red-700');
  });

  it('should apply medium size by default', () => {
    expect(element.classList).toContain('px-4');
    expect(element.classList).toContain('py-2.5');
    expect(element.classList).toContain('text-base');
  });

  describe('variants', () => {
    it.each([
      ['primary', 'bg-red-600'],
      ['secondary', 'bg-zinc-900'],
      ['outline', 'bg-transparent'],
      ['underline', 'underline'],
    ])('should apply %s variant', (variant, expectedClass) => {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();

      expect(element.classList).toContain(expectedClass);
    });

    it('should remove previous variant classes when changed', () => {
      fixture.componentRef.setInput('variant', 'underline');
      fixture.detectChanges();

      expect(element.classList).toContain('underline');
      expect(element.classList).not.toContain('bg-red-600');
      expect(element.classList).not.toContain('hover:bg-red-700');
    });
  });

  describe('sizes', () => {
    it.each([
      ['sm', 'px-3', 'py-1.5', 'text-sm'],
      ['md', 'px-4', 'py-2.5', 'text-base'],
      ['lg', 'px-6', 'py-3.5', 'text-lg'],
    ])('should apply %s size', (size, paddingX, paddingY, fontSize) => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();

      expect(element.classList).toContain(paddingX);
      expect(element.classList).toContain(paddingY);
      expect(element.classList).toContain(fontSize);
    });
  });

  describe('custom classes', () => {
    it('should apply custom classes', () => {
      fixture.componentRef.setInput('class', 'w-full mt-4');
      fixture.detectChanges();

      expect(element.classList).toContain('w-full');
      expect(element.classList).toContain('mt-4');
    });

    it('should override conflicting classes', () => {
      fixture.componentRef.setInput('class', 'px-8 bg-blue-600');
      fixture.detectChanges();

      expect(element.classList).toContain('px-8');
      expect(element.classList).toContain('bg-blue-600');

      expect(element.classList).not.toContain('px-4');
      expect(element.classList).not.toContain('bg-red-600');
    });
  });

  it('should project content', () => {
    const hostFixture = TestBed.createComponent(LinkTestHost);
    hostFixture.detectChanges();

    const link: HTMLElement = hostFixture.nativeElement.querySelector('app-link');

    expect(link.querySelector('span')?.textContent).toBe('Ver detalhes');
  });
});
