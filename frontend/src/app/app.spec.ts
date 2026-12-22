import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { youtubeEmbed } from './features/parche/youtube';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('crea el componente raíz', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

describe('youtubeEmbed', () => {
  it('convierte enlaces de YouTube en URLs de inserción', () => {
    expect(youtubeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(youtubeEmbed('https://youtu.be/dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  });

  it('rechaza dominios que no son de YouTube', () => {
    expect(youtubeEmbed('https://evil.example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(youtubeEmbed('no es una url')).toBeNull();
  });
});
