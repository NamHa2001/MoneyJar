import { TestBed } from '@angular/core/testing';
import { JarArt } from './jar-art';

describe('JarArt', () => {
  function create(icon: string) {
    const fixture = TestBed.createComponent(JarArt);
    fixture.componentRef.setInput('icon', icon);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('icon có hình 3D thì dùng hình', () => {
    expect(create('restaurant-outline').art()).toBe('images/3d/icon-food.webp');
    expect(create('bus-outline').art()).toBe('images/3d/icon-scooter.webp');
  });

  it('icon chưa có hình 3D thì vẫn hiện Ionicon', () => {
    expect(create('paw-outline').art()).toBe('');
  });
});
