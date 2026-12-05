import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Solitaire } from './solitaire';
import {
  createSolitaireGame,
  drawFromStock,
  hasWon,
  moveToFoundation,
  moveToTableau,
  SolitaireCard,
  SolitaireState,
  Suit,
} from './solitaire-rules';

function card(suit: Suit, value: number, faceUp = true): SolitaireCard {
  return { id: `${suit}-${value}`, suit, value, faceUp };
}

function emptyGame(): SolitaireState {
  return {
    stock: [],
    waste: [],
    foundations: [[], [], [], []],
    tableau: [[], [], [], [], [], [], []],
  };
}

describe('Solitaire rules', () => {
  it('deals 28 tableau cards and leaves 24 in the stock', () => {
    const game = createSolitaireGame(() => 0.5);
    const cards = [
      ...game.stock,
      ...game.waste,
      ...game.foundations.flat(),
      ...game.tableau.flat(),
    ];

    expect(game.tableau.map((pile) => pile.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(game.stock).toHaveLength(24);
    expect(game.tableau.flat().filter((dealtCard) => dealtCard.faceUp)).toHaveLength(7);
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map((dealtCard) => dealtCard.id)).size).toBe(52);
  });

  it('draws from the stock and recycles the waste in the original order', () => {
    const game = emptyGame();
    game.stock = [card('hearts', 1, false), card('clubs', 2, false)];
    game.waste = [card('spades', 3)];

    const firstDraw = drawFromStock(game);
    expect(firstDraw.stock).toHaveLength(1);
    expect(firstDraw.waste.at(-1)).toMatchObject({ suit: 'clubs', faceUp: true });

    const secondDraw = drawFromStock(firstDraw);
    const recycled = drawFromStock(secondDraw);
    expect(recycled.waste).toEqual([]);
    expect(recycled.stock.map((stockCard) => stockCard.id)).toEqual([
      'hearts-1',
      'clubs-2',
      'spades-3',
    ]);

    const drawnAgain = drawFromStock(recycled);
    expect(drawnAgain.waste.at(-1)?.id).toBe('spades-3');
    expect(game.stock).toHaveLength(2);
  });

  it('moves an alternating descending stack and turns over the exposed card', () => {
    const game = emptyGame();
    game.tableau[0] = [card('hearts', 7, false), card('spades', 13)];
    game.tableau[1] = [card('hearts', 12)];

    const next = moveToTableau(game, { kind: 'tableau', column: 0, index: 1 }, 1);

    expect(next?.tableau[1].map((movedCard) => movedCard.value)).toEqual([12, 13]);
    expect(next?.tableau[0]).toEqual([card('hearts', 7)]);
    expect(game.tableau[1]).toHaveLength(1);
  });

  it('rejects a move onto a card of the same color', () => {
    const game = emptyGame();
    game.tableau[0] = [card('hearts', 13)];
    game.tableau[1] = [card('diamonds', 12)];

    expect(moveToTableau(game, { kind: 'tableau', column: 0, index: 0 }, 1)).toBeNull();
  });

  it('moves only the matching next card to a foundation', () => {
    const game = emptyGame();
    game.waste = [card('hearts', 1)];

    const next = moveToFoundation(game, { kind: 'waste' }, 0);

    expect(next?.waste).toEqual([]);
    expect(next?.foundations[0]).toEqual([card('hearts', 1)]);
    expect(moveToFoundation(game, { kind: 'waste' }, 1)).toBeNull();
  });

  it('detects a win only when every foundation contains all thirteen cards', () => {
    const game = emptyGame();
    expect(hasWon(game)).toBe(false);
    game.foundations = game.foundations.map((_, foundationIndex) =>
      Array.from({ length: 13 }, (_, index) =>
        card((['hearts', 'diamonds', 'clubs', 'spades'] as Suit[])[foundationIndex], index + 1),
      ),
    );

    expect(hasWon(game)).toBe(true);
  });
});

describe('Solitaire screen', () => {
  it('moves a stock card into the waste when the stock is clicked', async () => {
    await TestBed.configureTestingModule({
      imports: [Solitaire],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(Solitaire);
    fixture.detectChanges();

    const stock = fixture.nativeElement.querySelector('.stock-pile') as HTMLButtonElement;
    const stockLabel = stock.getAttribute('aria-label');
    stock.click();
    fixture.detectChanges();

    expect(stock.getAttribute('aria-label')).not.toBe(stockLabel);
    expect(fixture.nativeElement.querySelector('.waste-pile .playing-card')).not.toBeNull();
  });
});
