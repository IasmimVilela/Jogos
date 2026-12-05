import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home catalog', () => {
  it('makes each game card a link without separate play or status labels', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('a.game-card') as NodeListOf<HTMLAnchorElement>;
    expect(cards.length).toBeGreaterThan(0);
    expect(Array.from(cards).every((card) => card.hasAttribute('href'))).toBe(true);
    expect(fixture.nativeElement.textContent).not.toContain('Jogar agora');
    expect(fixture.nativeElement.textContent).not.toContain('DISPONÍVEL');
  });
});
