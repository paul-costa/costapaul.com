import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { CONTACT_EMAIL, LINKS } from '../links';
import { LlmFrame } from '../llm/llm-frame';
import { RouterCard } from '../router/router-card';
import { Session } from '../session';

@Component({
  selector: 'app-home',
  imports: [MatIcon, LlmFrame, RouterCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly session = inject(Session);
  protected readonly links = LINKS;
  protected readonly email = CONTACT_EMAIL;
}
