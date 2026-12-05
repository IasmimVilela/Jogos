export type Side = 'light' | 'dark';

export interface Piece {
  side: Side;
  king: boolean;
}

export interface Position {
  row: number;
  column: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured: Position | null;
}

export type Board = (Piece | null)[][];

const DIRECTIONS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;

function isInsideBoard(row: number, column: number): boolean {
  return row >= 0 && row < 8 && column >= 0 && column < 8;
}

export function createInitialBoard(): Board {
  return Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 8 }, (_, column) => {
      if ((row + column) % 2 === 0) {
        return null;
      }

      if (row < 3) {
        return { side: 'dark', king: false };
      }

      if (row > 4) {
        return { side: 'light', king: false };
      }

      return null;
    }),
  );
}

function getCapturesFrom(board: Board, side: Side, from: Position): Move[] {
  const piece = board[from.row][from.column];

  if (!piece || piece.side !== side) {
    return [];
  }

  const moves: Move[] = [];

  for (const [rowStep, columnStep] of DIRECTIONS) {
    let row = from.row + rowStep;
    let column = from.column + columnStep;

    if (!piece.king) {
      if (
        isInsideBoard(row, column) &&
        board[row][column]?.side === (side === 'light' ? 'dark' : 'light') &&
        isInsideBoard(row + rowStep, column + columnStep) &&
        board[row + rowStep][column + columnStep] === null
      ) {
        moves.push({
          from,
          to: { row: row + rowStep, column: column + columnStep },
          captured: { row, column },
        });
      }

      continue;
    }

    while (isInsideBoard(row, column) && board[row][column] === null) {
      row += rowStep;
      column += columnStep;
    }

    if (
      !isInsideBoard(row, column) ||
      board[row][column]?.side !== (side === 'light' ? 'dark' : 'light')
    ) {
      continue;
    }

    const captured = { row, column };
    row += rowStep;
    column += columnStep;

    while (isInsideBoard(row, column) && board[row][column] === null) {
      moves.push({ from, to: { row, column }, captured });
      row += rowStep;
      column += columnStep;
    }
  }

  return moves;
}

function getMovesForPiece(board: Board, from: Position): Move[] {
  const piece = board[from.row][from.column];
  if (!piece) {
    return [];
  }

  const moves: Move[] = [];

  for (const [rowStep, columnStep] of DIRECTIONS) {
    if (!piece.king && rowStep !== (piece.side === 'light' ? -1 : 1)) {
      continue;
    }

    let row = from.row + rowStep;
    let column = from.column + columnStep;

    while (isInsideBoard(row, column) && board[row][column] === null) {
      moves.push({ from, to: { row, column }, captured: null });
      if (!piece.king) {
        break;
      }

      row += rowStep;
      column += columnStep;
    }
  }

  return moves;
}

export function getLegalMoves(board: Board, side: Side): Move[] {
  const pieces: Position[] = [];

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      if (board[row][column]?.side === side) {
        pieces.push({ row, column });
      }
    }
  }

  const captures = pieces.flatMap((position) => getCapturesFrom(board, side, position));
  return captures.length > 0
    ? captures
    : pieces.flatMap((position) => getMovesForPiece(board, position));
}

export function getCapturesForPiece(board: Board, side: Side, from: Position): Move[] {
  return getCapturesFrom(board, side, from);
}
