import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChessGame } from './chess';

describe('ChessGame', () => {
  async function createGame() {
    await TestBed.configureTestingModule({
      imports: [ChessGame],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(ChessGame);
    fixture.detectChanges();

    return fixture;
  }

  it('starts with a full board and moves a white pawn legally', async () => {
    const fixture = await createGame();
    const board = fixture.nativeElement.querySelector('.board') as HTMLElement;

    expect(board.querySelectorAll('button.square')).toHaveLength(64);
    expect(fixture.nativeElement.textContent).toContain('Vez das peças Brancas');

    (board.querySelector('[data-square="e2"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect((board.querySelector('[data-square="e4"]') as HTMLElement).classList).toContain(
      'legal-destination',
    );

    (board.querySelector('[data-square="e4"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(board.querySelector('[data-square="e2"]')?.textContent?.trim()).toBe('');
    expect(board.querySelector('[data-square="e4"]')?.textContent).toContain('♙');
    expect(fixture.nativeElement.textContent).toContain('Vez das peças Pretas');
  });

  it('resets the board and clears the move status', async () => {
    const fixture = await createGame();
    const board = fixture.nativeElement.querySelector('.board') as HTMLElement;

    (board.querySelector('[data-square="e2"]') as HTMLButtonElement).click();
    (board.querySelector('[data-square="e4"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.reset-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(board.querySelector('[data-square="e2"]')?.textContent).toContain('♙');
    expect(board.querySelector('[data-square="e4"]')?.textContent?.trim()).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Vez das peças Brancas');
  });
});
