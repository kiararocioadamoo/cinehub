import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { resolveCharacterAvatar } from '../../features/auth/pages/login/login.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a routerLink="/" class="brand">CineHub</a>
      <div class="links">
        <a routerLink="/search" routerLinkActive="active">Buscar</a>
        <a routerLink="/watchlist" routerLinkActive="active">Por Ver</a>
        <a routerLink="/watched" routerLinkActive="active">Ya Vistas</a>
      </div>
      <div class="user">
        <a routerLink="/avatar" class="avatar-link">
          @if (getAvatarDisplay(); as av) {
            <span class="nav-avatar nav-avatar-img">
              <img [src]="av.image" [alt]="authService.displayName()" />
            </span>
          } @else {
            <span class="nav-avatar nav-avatar-fallback">{{ getInitials() }}</span>
          }
        </a>
        <span class="user-name">{{ authService.displayName() }}</span>
        <button (click)="authService.logout()">Salir</button>
      </div>
    </nav>
  `,
  styles: `
    .navbar {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 0 clamp(1rem, 4vw, 2.5rem);
      height: 56px;
      background: rgba(17, 24, 39, 0.88);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(14px);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--accent);
      text-decoration: none;
    }
    .links { display: flex; gap: 0.4rem; flex: 1; }
    .links a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.9rem;
      padding: 0.45rem 0.7rem;
      border-radius: var(--radius);
    }
    .links a:hover { color: var(--text-primary); background: rgba(255,255,255,0.04); }
    .links a.active { color: var(--text-primary); background: var(--accent-dim); }
    .user {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--text-secondary);
      font-size: 0.85rem;
    }
    .avatar-link {
      display: flex;
      text-decoration: none;
    }
    .nav-avatar {
      display: flex;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid var(--border);
      transition: border-color 0.18s;
    }
    .avatar-link:hover .nav-avatar {
      border-color: var(--accent);
    }
    .nav-avatar-fallback {
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #2563eb, #38bdf8);
      color: white;
      font-size: 0.75rem;
      font-weight: 900;
    }
    .nav-avatar-img {
      padding: 0;
      background: none;
    }
    .nav-avatar-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .user-name {
      color: var(--text-secondary);
    }
    .user button {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-secondary);
      padding: 0.35rem 0.7rem;
      border-radius: var(--radius);
      cursor: pointer;
      font-size: 0.8rem;
    }
    .user button:hover { border-color: var(--accent); color: var(--accent-hover); }
    @media (max-width: 640px) {
      .navbar { height: auto; min-height: 56px; flex-wrap: wrap; padding-block: 0.75rem; }
      .links { order: 3; flex-basis: 100%; }
      .user { margin-left: auto; }
    }
  `,
})
export class NavbarComponent {
  authService = inject(AuthService);

  getAvatarDisplay(): { image: string } | null {
    return resolveCharacterAvatar(this.authService.avatarUrl());
  }

  getInitials(): string {
    const name = this.authService.displayName();
    return name ? name.charAt(0).toUpperCase() : '?';
  }
}
