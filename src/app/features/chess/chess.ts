import { Component, signal } from '@angular/core';
import { Chess, SQUARES } from 'chess.js';
import type { Color, Piece, PieceSymbol, Square } from 'chess.js';
import { GameMenu } from '../../shared/game-menu/game-menu';

interface ChessSquare {
  index: number;
  name: Square;
  row: number;
  column: number;
  piece: Piece | null;
}

interface PromotionRequest {
  from: Square;
  to: Square;
  color: Color;
}

type PromotionPiece = Extract<PieceSymbol, 'q' | 'r' | 'b' | 'n'>;

const PIECE_SYMBOLS: Record<Color, Record<PieceSymbol, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const PIECE_NAMES: Record<PieceSymbol, string> = {
  k: 'rei',
  q: 'dama',
  r: 'torre',
  b: 'bispo',
  n: 'cavalo',
  p: 'peão',
};

@Component({
  imports: [GameMenu],
  selector: 'app-chess',
  styleUrl: './chess.css',
  templateUrl: './chess.html',
})
export class ChessGame {
  private readonly game = new Chess();

  protected readonly squares = signal<ChessSquare[]>([]);
  protected readonly selected = signal<Square | null>(null);
  protected readonly legalDestinations = signal<Square[]>([]);
  protected readonly turn = signal<Color>('w');
  protected readonly status = signal('Vez das Brancas');
  protected readonly gameOver = signal(false);
  protected readonly inCheck = signal(false);
  protected readonly lastMoveFrom = signal<Square | null>(null);
  protected readonly lastMoveTo = signal<Square | null>(null);
  protected readonly checkedKing = signal<Square | null>(null);
  protected readonly promotion = signal<PromotionRequest | null>(null);
  protected readonly promotionOptions: { type: PromotionPiece; name: string }[] = [
    { type: 'q', name: 'Dama' },
    { type: 'r', name: 'Torre' },
    { type: 'b', name: 'Bispo' },
    { type: 'n', name: 'Cavalo' },
  ];

  constructor() {
    this.syncState();
  }

  protected selectSquare(square: ChessSquare): void {
    if (this.gameOver() || this.promotion()) {
      return;
    }

    const selected = this.selected();
    if (selected) {
      const move = this.game
        .moves({ square: selected, verbose: true })
        .find((candidate) => candidate.to === square.name);

      if (move) {
        if (move.promotion) {
          this.promotion.set({ from: move.from, to: move.to, color: move.color });
          return;
        }

        this.playMove(move.from, move.to);
        return;
      }
    }

    if (square.piece?.color === this.turn()) {
      this.selected.set(square.name);
      this.legalDestinations.set([
        ...new Set(this.game.moves({ square: square.name, verbose: true }).map((move) => move.to)),
      ]);
      return;
    }

    this.clearSelection();
  }

  protected choosePromotion(type: PromotionPiece): void {
    const promotion = this.promotion();
    if (!promotion) {
      return;
    }

    this.promotion.set(null);
    this.playMove(promotion.from, promotion.to, type);
  }

  protected reset(): void {
    this.game.reset();
    this.promotion.set(null);
    this.clearSelection();
    this.syncState();
  }

  protected pieceSymbol(piece: Piece): string {
    return PIECE_SYMBOLS[piece.color][piece.type];
  }

  protected pieceLabel(piece: Piece): string {
    return `${PIECE_NAMES[piece.type]} ${piece.color === 'w' ? 'branca' : 'preta'}`;
  }

  protected isDarkSquare(square: ChessSquare): boolean {
    return (square.row + square.column) % 2 === 1;
  }

  protected isLegalDestination(square: ChessSquare): boolean {
    return this.legalDestinations().includes(square.name);
  }

  protected isLastMove(square: ChessSquare): boolean {
    return square.name === this.lastMoveFrom() || square.name === this.lastMoveTo();
  }

  protected isCheckedKing(square: ChessSquare): boolean {
    return square.name === this.checkedKing();
  }

  protected squareLabel(square: ChessSquare): string {
    return square.piece
      ? `Casa ${square.name}, ${this.pieceLabel(square.piece)}`
      : `Casa ${square.name}, vazia`;
  }

  protected playerName(color: Color): string {
    return color === 'w' ? 'Brancas' : 'Pretas';
  }

  private playMove(from: Square, to: Square, promotion?: PromotionPiece): void {
    this.game.move({ from, to, promotion });
    this.clearSelection();
    this.syncState();
  }

  private clearSelection(): void {
    this.selected.set(null);
    this.legalDestinations.set([]);
  }

  private syncState(): void {
    const board = this.game.board();
    this.squares.set(
      board.flatMap((row, rowIndex) =>
        row.map((piece, columnIndex) => ({
          index: rowIndex * 8 + columnIndex,
          name: SQUARES[rowIndex * 8 + columnIndex],
          row: rowIndex,
          column: columnIndex,
          piece: piece ? { color: piece.color, type: piece.type } : null,
        })),
      ),
    );

    const turn = this.game.turn();
    const inCheck = this.game.isCheck();
    this.turn.set(turn);
    this.inCheck.set(inCheck);
    this.gameOver.set(this.game.isGameOver());

    const history = this.game.history({ verbose: true });
    const lastMove = history.length > 0 ? history[history.length - 1] : null;
    this.lastMoveFrom.set(lastMove?.from ?? null);
    this.lastMoveTo.set(lastMove?.to ?? null);
    this.checkedKing.set(
      inCheck ? (this.game.findPiece({ color: turn, type: 'k' })[0] ?? null) : null,
    );

    if (this.game.isCheckmate()) {
      this.status.set(`Xeque-mate! Peças ${this.playerName(turn === 'w' ? 'b' : 'w')} venceram.`);
    } else if (this.game.isStalemate()) {
      this.status.set('Empate por afogamento.');
    } else if (this.game.isThreefoldRepetition()) {
      this.status.set('Empate por repetição de posição.');
    } else if (this.game.isDrawByFiftyMoves()) {
      this.status.set('Empate pela regra dos 50 lances.');
    } else if (this.game.isInsufficientMaterial()) {
      this.status.set('Empate por material insuficiente.');
    } else if (inCheck) {
      this.status.set(`Xeque! Vez das peças ${this.playerName(turn)}.`);
    } else if (this.game.isDraw()) {
      this.status.set('Empate.');
    } else {
      this.status.set(`Vez das peças ${this.playerName(turn)}.`);
    }
  }
}
