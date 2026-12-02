import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface GameCard {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  route?: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly games: GameCard[] = [
    {
      id: 'tic-tac-toe',
      name: 'Jogo da velha',
      description: 'Um clássico rápido. Alinhe três símbolos e vença a rodada.',
      category: 'ESTRATÉGIA · 2 JOGADORES',
      icon: '×○',
      route: '/jogo-da-velha',
    },
    {
      id: 'chess',
      name: 'Xadrez',
      description: 'Prepare suas peças, planeje os próximos lances e dê xeque-mate.',
      category: 'ESTRATÉGIA · 2 JOGADORES',
      icon: '♞',
    },
    {
      id: 'checkers',
      name: 'Damas',
      description: 'Salte as peças adversárias e seja o primeiro a coroar suas damas.',
      category: 'TABULEIRO · 2 JOGADORES',
      icon: '●',
    },
  ];
}
