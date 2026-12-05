import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMenu } from '../../shared/game-menu/game-menu';

interface GameCard {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  route?: string;
}

@Component({
  imports: [GameMenu, RouterLink],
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
      route: '/xadrez',
    },
    {
      id: 'checkers',
      name: 'Damas',
      description: 'Salte as peças adversárias e seja o primeiro a coroar suas damas.',
      category: 'TABULEIRO · 2 JOGADORES',
      icon: '●',
      route: '/damas',
    },
    {
      id: 'solitaire',
      name: 'Paciência',
      description: 'Organize o baralho por naipes e complete as quatro fundações.',
      category: 'CARTAS · 1 JOGADOR',
      icon: '♠',
      route: '/paciencia',
    },
    {
      id: 'minesweeper',
      name: 'Campo Minado',
      description: 'Use os números como pistas e abra todas as casas sem minas.',
      category: 'LÓGICA · 1 JOGADOR',
      icon: '✹',
      route: '/campo-minado',
    },
  ];
}
