import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Footer } from './footer';

describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render a semantic footer element', () => {
    expect(element.querySelector('footer')).not.toBeNull();
  });

  it('should display the developer credit', () => {
    const paragraph = element.querySelector('p');

    expect(paragraph?.textContent).toContain('Desenvolvido por');
  });

  it('should display the developer name', () => {
    const link = element.querySelector('a');

    expect(link?.textContent?.trim()).toBe('Vinicius Italo da Cruz');
  });

  it('should link to the developer GitHub profile', () => {
    const link = element.querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://github.com/ViniciusItalodaCruz');
  });

  it('should open the GitHub link in a new tab', () => {
    const link = element.querySelector('a');

    expect(link?.getAttribute('target')).toBe('_blank');
  });
});
