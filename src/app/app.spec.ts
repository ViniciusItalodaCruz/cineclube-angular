import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { Footer, Header } from '@/layout';

import { App } from './app';

@Component({
  selector: 'app-header',
  template: '',
})
class HeaderStub {}

@Component({
  selector: 'app-footer',
  template: '',
})
class FooterStub {}

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    })
      .overrideComponent(App, {
        remove: {
          imports: [Header, Footer],
        },
        add: {
          imports: [HeaderStub, FooterStub],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should create the application', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the main element', () => {
    expect(element.querySelector('main')).not.toBeNull();
  });

  it('should render the header', () => {
    expect(element.querySelector('main app-header')).not.toBeNull();
  });

  it('should render the router outlet', () => {
    expect(element.querySelector('main router-outlet')).not.toBeNull();
  });

  it('should render the footer', () => {
    expect(element.querySelector('main app-footer')).not.toBeNull();
  });

  it('should render the layout components in the correct order', () => {
    const main = element.querySelector('main');

    const children = Array.from(main?.children ?? [], (child) => child.tagName.toLowerCase());

    expect(children).toEqual(['app-header', 'router-outlet', 'app-footer']);
  });
});
