import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button appButton>
      <span>Salvar</span>
    </button>
  `,
})
class ButtonTestHost {}

describe('Button', () => {
  let fixture: ComponentFixture<Button>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button, ButtonTestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(Button);
    button = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should render a native button', () => {
    const hostFixture = TestBed.createComponent(ButtonTestHost);
    hostFixture.detectChanges();

    const element = hostFixture.nativeElement.querySelector('button[appButton]');

    expect(element).toBeInstanceOf(HTMLButtonElement);
  });

  it('should apply base classes', () => {
    expect(button.classList).toContain('inline-flex');
    expect(button.classList).toContain('items-center');
    expect(button.classList).toContain('justify-center');
    expect(button.classList).toContain('rounded-lg');
  });

  it('should apply primary variant by default', () => {
    expect(button.classList).toContain('bg-red-600');
    expect(button.classList).toContain('hover:bg-red-700');
  });

  it('should apply medium size by default', () => {
    expect(button.classList).toContain('px-4');
    expect(button.classList).toContain('py-2.5');
    expect(button.classList).toContain('text-base');
  });

  describe('variants', () => {
    it.each([
      ['primary', 'bg-red-600'],
      ['secondary', 'bg-zinc-900'],
      ['outline', 'bg-transparent'],
    ])('should apply %s variant', (variant, expectedClass) => {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();

      expect(button.classList).toContain(expectedClass);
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

      expect(button.classList).toContain(paddingX);
      expect(button.classList).toContain(paddingY);
      expect(button.classList).toContain(fontSize);
    });
  });

  describe('custom classes', () => {
    it('should apply custom classes', () => {
      fixture.componentRef.setInput('class', 'w-full mt-4');
      fixture.detectChanges();

      expect(button.classList).toContain('w-full');
      expect(button.classList).toContain('mt-4');
    });

    it('should override conflicting classes', () => {
      fixture.componentRef.setInput('class', 'px-8 bg-blue-600');
      fixture.detectChanges();

      expect(button.classList).toContain('px-8');
      expect(button.classList).toContain('bg-blue-600');

      expect(button.classList).not.toContain('px-4');
      expect(button.classList).not.toContain('bg-red-600');
    });
  });

  describe('disabled state', () => {
    it('should be enabled by default', () => {
      expect(button.disabled).toBe(false);
    });

    it('should disable the button', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      expect(button.disabled).toBe(true);
    });

    it('should enable a previously disabled button', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();

      expect(button.disabled).toBe(false);
    });

    it.each([
      ['', true],
      ['true', true],
      ['false', false],
    ])('should transform disabled attribute %j to %s', (value, expected) => {
      fixture.componentRef.setInput('disabled', value);
      fixture.detectChanges();

      expect(button.disabled).toBe(expected);
    });
  });

  it('should project content', () => {
    const hostFixture = TestBed.createComponent(ButtonTestHost);
    hostFixture.detectChanges();

    const element: HTMLButtonElement = hostFixture.nativeElement.querySelector('button');

    expect(element.querySelector('span')?.textContent).toBe('Salvar');
  });
});
