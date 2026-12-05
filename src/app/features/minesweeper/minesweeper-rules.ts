export const ROWS = 9;
export const COLUMNS = 9;
export const MINE_COUNT = 10;

export interface MineCell {
  row: number;
  column: number;
  hasMine: boolean;
  adjacentMines: number;
  revealed: boolean;
  flagged: boolean;
}

export interface MinePosition {
  row: number;
  column: number;
}

export type MinefieldStatus = 'playing' | 'won' | 'lost';

export interface MinesweeperState {
  cells: MineCell[][];
  minesPlaced: boolean;
  status: MinefieldStatus;
  explodedCell: MinePosition | null;
}

function createCells(): MineCell[][] {
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLUMNS }, (_, column) => ({
      row,
      column,
      hasMine: false,
      adjacentMines: 0,
      revealed: false,
      flagged: false,
    })),
  );
}

function cloneState(state: MinesweeperState): MinesweeperState {
  return {
    ...state,
    explodedCell: state.explodedCell ? { ...state.explodedCell } : null,
    cells: state.cells.map((row) => row.map((cell) => ({ ...cell }))),
  };
}

function isInBounds(row: number, column: number): boolean {
  return row >= 0 && row < ROWS && column >= 0 && column < COLUMNS;
}

function placeMines(
  cells: MineCell[][],
  safeCell: MinePosition,
  random: () => number,
): void {
  const candidates = cells.flat().filter(
    (cell) =>
      Math.abs(cell.row - safeCell.row) > 1 || Math.abs(cell.column - safeCell.column) > 1,
  );

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]];
  }

  for (const cell of candidates.slice(0, MINE_COUNT)) {
    cells[cell.row][cell.column].hasMine = true;
  }

  for (const row of cells) {
    for (const cell of row) {
      if (cell.hasMine) {
        continue;
      }

      cell.adjacentMines = cells
        .flat()
        .filter(
          (neighbor) =>
            neighbor.hasMine &&
            Math.abs(neighbor.row - cell.row) <= 1 &&
            Math.abs(neighbor.column - cell.column) <= 1,
        ).length;
    }
  }
}

export function createMinesweeperGame(): MinesweeperState {
  return {
    cells: createCells(),
    minesPlaced: false,
    status: 'playing',
    explodedCell: null,
  };
}

export function toggleFlag(
  state: MinesweeperState,
  row: number,
  column: number,
): MinesweeperState {
  const cell = state.cells[row]?.[column];
  if (!cell || state.status !== 'playing' || cell.revealed) {
    return state;
  }

  const next = cloneState(state);
  next.cells[row][column].flagged = !next.cells[row][column].flagged;
  return next;
}

export function revealCell(
  state: MinesweeperState,
  row: number,
  column: number,
  random: () => number = Math.random,
): MinesweeperState {
  const target = state.cells[row]?.[column];
  if (!target || target.flagged || target.revealed || state.status !== 'playing') {
    return state;
  }

  const next = cloneState(state);
  if (!next.minesPlaced) {
    placeMines(next.cells, { row, column }, random);
    next.minesPlaced = true;
  }

  const firstCell = next.cells[row][column];
  if (firstCell.hasMine) {
    firstCell.revealed = true;
    next.status = 'lost';
    next.explodedCell = { row, column };
    return next;
  }

  const queue: MinePosition[] = [{ row, column }];
  while (queue.length > 0) {
    const position = queue.shift();
    if (!position) {
      continue;
    }

    const cell = next.cells[position.row][position.column];
    if (cell.revealed || cell.flagged || cell.hasMine) {
      continue;
    }

    cell.revealed = true;
    if (cell.adjacentMines === 0) {
      for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
        for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
          const neighborRow = position.row + rowOffset;
          const neighborColumn = position.column + columnOffset;
          if (isInBounds(neighborRow, neighborColumn)) {
            queue.push({ row: neighborRow, column: neighborColumn });
          }
        }
      }
    }
  }

  const safeCells = next.cells.flat().filter((cell) => !cell.hasMine);
  if (safeCells.every((cell) => cell.revealed)) {
    next.status = 'won';
  }
  return next;
}
