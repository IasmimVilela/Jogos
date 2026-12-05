import { Component, computed, signal } from '@angular/core';
import { GameMenu } from '../../shared/game-menu/game-menu';
import {
  createSolitaireGame,
  drawFromStock,
  FOUNDATION_SUITS,
  hasWon,
  moveToFoundation,
  moveToTableau,
  Selection,
  SolitaireCard,
  Suit,
} from './solitaire-rules';

const SUIT_SYMBOLS: Record<Suit, string> = {
  clubs: '♣',
  diamonds: '♦',
  hearts: '♥',
  spades: '♠',
};

const SUIT_NAMES: Record<Suit, string> = {
  clubs: 'paus',
  diamonds: 'ouros',
  hearts: 'copas',
  spades: 'espadas',
};

@Component({
  imports: [GameMenu],
  selector: 'app-solitaire',
  styleUrl: './solitaire.css',
  templateUrl: './solitaire.html',
})
export class Solitaire {
  protected readonly game = signal(createSolitaireGame());
  protected readonly selection = signal<Selection | null>(null);
  protected readonly foundationSuits = FOUNDATION_SUITS;
  protected readonly won = computed(() => hasWon(this.game()));
  protected readonly status = computed(() => {
    const game = this.game();
    if (this.won()) {
      return 'Você venceu! Parabéns pela partida.';
    }

    if (game.stock.length > 0) {
      return `${game.stock.length} cartas no monte de compra.`;
    }

    return game.waste.length > 0
      ? 'Monte vazio. Clique nele para reciclar as cartas.'
      : 'Mova as cartas para as fundações para vencer.';
  });

  protected draw(): void {
    if (this.won()) {
      return;
    }

    this.game.update(drawFromStock);
    this.selection.set(null);
  }

  protected newGame(): void {
    this.game.set(createSolitaireGame());
    this.selection.set(null);
  }

  protected selectWaste(): void {
    if (this.game().waste.length > 0) {
      this.selection.set({ kind: 'waste' });
    }
  }

  protected selectFoundation(pile: number): void {
    if (this.tryMoveToFoundation(pile)) {
      return;
    }

    if (this.game().foundations[pile].length > 0) {
      this.selection.set({ kind: 'foundation', pile });
    }
  }

  protected selectTableauCard(column: number, index: number, card: SolitaireCard): void {
    if (!card.faceUp || this.won()) {
      return;
    }

    if (this.tryMoveToTableau(column)) {
      return;
    }

    const selected = this.selection();
    if (
      selected?.kind === 'tableau' &&
      selected.column === column &&
      selected.index === index
    ) {
      this.selection.set(null);
    } else {
      this.selection.set({ kind: 'tableau', column, index });
    }
  }

  protected moveToTableau(column: number): void {
    this.tryMoveToTableau(column);
  }

  protected topCard(cards: SolitaireCard[]): SolitaireCard | null {
    return cards.length > 0 ? cards[cards.length - 1] : null;
  }

  protected cardColor(card: SolitaireCard): 'red' | 'black' {
    return card.suit === 'hearts' || card.suit === 'diamonds' ? 'red' : 'black';
  }

  protected cardSuitSymbol(suit: Suit): string {
    return SUIT_SYMBOLS[suit];
  }

  protected cardLabel(card: SolitaireCard): string {
    const rank = this.cardRankLabel(card.value);
    return `${rank} de ${SUIT_NAMES[card.suit]}`;
  }

  protected cardRankLabel(value: number): string {
    if (value === 1) {
      return 'A';
    }
    if (value === 11) {
      return 'J';
    }
    if (value === 12) {
      return 'Q';
    }
    if (value === 13) {
      return 'K';
    }
    return String(value);
  }

  protected isSelectedTableauCard(column: number, index: number): boolean {
    const selected = this.selection();
    return selected?.kind === 'tableau' && selected.column === column && index >= selected.index;
  }

  protected isSelectedWaste(): boolean {
    return this.selection()?.kind === 'waste';
  }

  protected isSelectedFoundation(pile: number): boolean {
    const selected = this.selection();
    return selected?.kind === 'foundation' && selected.pile === pile;
  }

  private tryMoveToTableau(column: number): boolean {
    const selected = this.selection();
    if (!selected) {
      return false;
    }

    const next = moveToTableau(this.game(), selected, column);
    if (!next) {
      return false;
    }

    this.game.set(next);
    this.selection.set(null);
    return true;
  }

  private tryMoveToFoundation(pile: number): boolean {
    const selected = this.selection();
    if (!selected) {
      return false;
    }

    const next = moveToFoundation(this.game(), selected, pile);
    if (!next) {
      return false;
    }

    this.game.set(next);
    this.selection.set(null);
    return true;
  }
}
