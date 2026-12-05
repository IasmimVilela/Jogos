export type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades';

export interface SolitaireCard {
  id: string;
  suit: Suit;
  value: number;
  faceUp: boolean;
}

export interface SolitaireState {
  stock: SolitaireCard[];
  waste: SolitaireCard[];
  foundations: SolitaireCard[][];
  tableau: SolitaireCard[][];
}

export type Selection =
  | { kind: 'tableau'; column: number; index: number }
  | { kind: 'waste' }
  | { kind: 'foundation'; pile: number };

export const FOUNDATION_SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

const SUITS: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades'];

function isRed(suit: Suit): boolean {
  return suit === 'diamonds' || suit === 'hearts';
}

function cloneState(state: SolitaireState): SolitaireState {
  return {
    stock: state.stock.map((card) => ({ ...card })),
    waste: state.waste.map((card) => ({ ...card })),
    foundations: state.foundations.map((pile) => pile.map((card) => ({ ...card }))),
    tableau: state.tableau.map((pile) => pile.map((card) => ({ ...card }))),
  };
}

function selectedCards(state: SolitaireState, selection: Selection): SolitaireCard[] | null {
  if (selection.kind === 'tableau') {
    const column = state.tableau[selection.column];
    if (!column || selection.index < 0 || selection.index >= column.length) {
      return null;
    }

    const cards = column.slice(selection.index);
    if (
      cards.some((card) => !card.faceUp) ||
      cards.some(
        (card, index) =>
          index > 0 &&
          (cards[index - 1].value !== card.value + 1 ||
            isRed(cards[index - 1].suit) === isRed(card.suit)),
      )
    ) {
      return null;
    }

    return cards;
  }

  const pile = selection.kind === 'waste' ? state.waste : state.foundations[selection.pile];
  const card = pile?.[pile.length - 1];
  return card?.faceUp ? [card] : null;
}

function removeSelection(
  state: SolitaireState,
  selection: Selection,
  cardCount: number,
): SolitaireCard[] {
  if (selection.kind === 'tableau') {
    const cards = state.tableau[selection.column].splice(selection.index, cardCount);
    const newTop = state.tableau[selection.column].at(-1);
    if (newTop && !newTop.faceUp) {
      newTop.faceUp = true;
    }
    return cards;
  }

  const pile = selection.kind === 'waste' ? state.waste : state.foundations[selection.pile];
  return pile.splice(pile.length - cardCount, cardCount);
}

export function createSolitaireGame(random: () => number = Math.random): SolitaireState {
  const deck = SUITS.flatMap((suit) =>
    Array.from({ length: 13 }, (_, index) => ({
      id: `${suit}-${index + 1}`,
      suit,
      value: index + 1,
      faceUp: false,
    })),
  );

  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }

  const tableau: SolitaireCard[][] = [];
  let nextCard = 0;
  for (let column = 0; column < 7; column += 1) {
    const pile = deck.slice(nextCard, nextCard + column + 1);
    pile[pile.length - 1].faceUp = true;
    tableau.push(pile);
    nextCard += column + 1;
  }

  return {
    stock: deck.slice(nextCard),
    waste: [],
    foundations: FOUNDATION_SUITS.map(() => []),
    tableau,
  };
}

export function drawFromStock(state: SolitaireState): SolitaireState {
  const next = cloneState(state);

  if (next.stock.length > 0) {
    const card = next.stock.pop();
    if (card) {
      card.faceUp = true;
      next.waste.push(card);
    }
  } else if (next.waste.length > 0) {
    next.stock = next.waste.reverse().map((card) => ({ ...card, faceUp: false }));
    next.waste = [];
  }

  return next;
}

export function moveToTableau(
  state: SolitaireState,
  selection: Selection,
  targetColumn: number,
): SolitaireState | null {
  const cards = selectedCards(state, selection);
  const target = state.tableau[targetColumn];

  if (
    !cards ||
    !target ||
    (selection.kind === 'tableau' && selection.column === targetColumn)
  ) {
    return null;
  }

  const movingCard = cards[0];
  const targetCard = target[target.length - 1];
  if (targetCard) {
    if (
      !targetCard.faceUp ||
      targetCard.value !== movingCard.value - 1 ||
      isRed(targetCard.suit) === isRed(movingCard.suit)
    ) {
      return null;
    }
  } else if (movingCard.value !== 13) {
    return null;
  }

  const next = cloneState(state);
  const movedCards = removeSelection(next, selection, cards.length);
  next.tableau[targetColumn].push(...movedCards);
  return next;
}

export function moveToFoundation(
  state: SolitaireState,
  selection: Selection,
  targetPile: number,
): SolitaireState | null {
  if (selection.kind === 'foundation') {
    return null;
  }

  const cards = selectedCards(state, selection);
  const card = cards?.[0];
  const foundation = state.foundations[targetPile];
  const foundationTop = foundation?.[foundation.length - 1];

  if (
    !card ||
    !foundation ||
    (selection.kind === 'tableau' &&
      (selection.index !== state.tableau[selection.column].length - 1 || cards.length !== 1)) ||
    card.suit !== FOUNDATION_SUITS[targetPile] ||
    (foundationTop ? card.value !== foundationTop.value + 1 : card.value !== 1)
  ) {
    return null;
  }

  const next = cloneState(state);
  const movedCard = removeSelection(next, selection, 1)[0];
  next.foundations[targetPile].push(movedCard);
  return next;
}

export function hasWon(state: SolitaireState): boolean {
  return state.foundations.every((pile) => pile.length === 13);
}
