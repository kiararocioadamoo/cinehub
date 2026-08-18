import { Component, input, output } from '@angular/core';

export interface LoginProfile {
  username: string;
  displayName: string;
  initials: string;
  tone: string;
}

@Component({
  selector: 'app-profile-picker',
  standalone: true,
  template: `
    <div class="profile-grid">
      @for (profile of profiles(); track profile.username) {
        <button type="button" class="profile" (click)="select.emit(profile)">
          @if (avatarImages()[profile.username]; as image) {
            <span class="avatar avatar-img">
              <img [src]="image" [alt]="profile.displayName" />
            </span>
          } @else {
            <span class="avatar" [style.background]="profile.tone">{{ profile.initials }}</span>
          }
          <span>{{ profile.displayName }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    .profile-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(150px, 190px));
      justify-content: center;
      gap: clamp(1rem, 4vw, 1.75rem);
    }
    .profile {
      display: grid;
      gap: 0.9rem;
      justify-items: center;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-card);
      color: var(--text-secondary);
      cursor: pointer;
      font-family: var(--font-display);
      font-size: 1.3rem;
      letter-spacing: 0.03em;
      padding: 1.5rem 1rem 1.25rem;
      transition: transform 0.18s, border-color 0.18s, box-shadow 0.18s;
    }
    .avatar {
      display: grid;
      width: min(28vw, 96px);
      max-width: 96px;
      aspect-ratio: 1;
      place-items: center;
      border: 2px solid transparent;
      border-radius: 50%;
      color: white;
      font-family: var(--font-body);
      font-size: 2.2rem;
      font-weight: 800;
      box-shadow: var(--shadow);
      transition: transform 0.18s, border-color 0.18s;
      overflow: hidden;
    }
    .avatar-img {
      padding: 0;
      background: none;
    }
    .avatar-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .profile:hover {
      color: var(--text-primary);
      transform: translateY(-3px);
      border-color: var(--accent);
      box-shadow: 0 12px 32px rgba(242, 169, 59, 0.18);
    }
    .profile:hover .avatar {
      border-color: var(--accent);
      transform: scale(1.03);
    }
    @media (max-width: 480px) {
      .profile-grid {
        grid-template-columns: repeat(2, minmax(110px, 1fr));
      }
      .avatar { font-size: 2.25rem; }
    }
  `,
})
export class ProfilePickerComponent {
  profiles = input.required<LoginProfile[]>();
  avatarImages = input<Record<string, string | null>>({});
  select = output<LoginProfile>();
}
