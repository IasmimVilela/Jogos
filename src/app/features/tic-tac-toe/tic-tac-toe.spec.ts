import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TicTacToe } from './tic-tac-toe';

describe('TicTacToe', () => {
  async function createGame() {
    await TestBed.configureTestingModule({
      imports: [TicTacToe],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(TicTacToe);
    fixture.detectChanges();

    return fixture;
  }

  it('declares a winner and starts a fresh game after reset', async () => {
    const fixture = await createGame();
    const cells = fixture.nativeElement.querySelectorAll('button.board-cell') as NodeListOf<HTMLButtonElement>;

    for (const index of [0, 3, 1, 4, 2]) {
      cells[index].click();
      fixture.detectChanges();
    }

    expect(fixture.nativeElement.textContent).toContain('X venceu!');
    expect([...cells].every((cell) => cell.disabled)).toBe(true);

    (fixture.nativeElement.querySelector('.reset-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Vez de jogar com X');
    expect([...cells].every((cell) => !cell.disabled)).toBe(true);
  });

  it('recognizes a draw when all cells are filled without a winner', async () => {
    const fixture = await createGame();
    const cells = fixture.nativeElement.querySelectorAll('button.board-cell') as NodeListOf<HTMLButtonElement>;

    for (const index of [0, 1, 2, 4, 3, 5, 7, 6, 8]) {
      cells[index].click();
      fixture.detectChanges();
    }

    expect(fixture.nativeElement.textContent).toContain('Deu velha!');
  });
});
