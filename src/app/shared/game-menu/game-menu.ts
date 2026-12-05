import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-game-menu',
  styleUrl: './game-menu.css',
  templateUrl: './game-menu.html',
})
export class GameMenu {}
