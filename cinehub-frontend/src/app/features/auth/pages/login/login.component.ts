import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, ProfileInfo } from '../../../../core/auth/auth.service';
import { CHARACTERS, Character } from '../../../../shared/components/character-icons.data';

interface LoginProfile {
  username: string;
  displayName: string;
  initials: string;
  tone: string;
}

const ALL_CHARACTERS: Character[] = CHARACTERS.flatMap((p) => [p.male, p.female]);
const CHAR_MAP = new Map(ALL_CHARACTERS.map((c) => [c.id, c]));

export function resolveAvatar(avatarUrl: string | null): { image: string } | null {
  if (!avatarUrl) return null;
  if (avatarUrl.startsWith('char:')) {
    const char = CHAR_MAP.get(avatarUrl.slice(5));
    return char ? { image: char.image } : null;
  }
  if (avatarUrl.startsWith('data:image')) {
    return { image: avatarUrl };
  }
  return null;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="login-screen">
      <section class="profiles" aria-label="Elegir perfil">
        <p class="brand">CineHub</p>

        @if (!selectedProfile()) {
          <h1>Quien va a mirar?</h1>
          <div class="profile-grid">
            @for (profile of profiles; track profile.username) {
              <button type="button" class="profile" (click)="selectProfile(profile)">
                @if (getAvatarDisplay(profile.username); as av) {
                  <span class="avatar avatar-img">
                    <img [src]="av.image" [alt]="profile.displayName" />
                  </span>
                } @else {
                  <span class="avatar" [style.background]="profile.tone">{{ profile.initials }}</span>
                }
                <span>{{ profile.displayName }}</span>
              </button>
            }
          </div>
        } @else {
          <button type="button" class="back" (click)="clearProfile()">Cambiar perfil</button>

          <div class="selected">
            @if (getAvatarDisplay(selectedProfile()!.username); as av) {
              <span class="avatar large avatar-img">
                <img [src]="av.image" [alt]="selectedProfile()!.displayName" />
              </span>
            } @else {
              <span class="avatar large" [style.background]="selectedProfile()!.tone">
                {{ selectedProfile()!.initials }}
              </span>
            }
            <button type="button" class="photo-btn" (click)="fileInput.click()" [disabled]="savingPhoto()">
              {{ savingPhoto() ? 'Guardando...' : 'Cambiar foto' }}
            </button>
            <input #fileInput type="file" accept="image/*" hidden (change)="onFileSelected($event)" />
            <h1>Hola, {{ selectedProfile()!.displayName }}</h1>
            <p>Ingresa tu contrasena para continuar.</p>
          </div>

          @if (photoError()) {
            <div class="error">{{ photoError() }}</div>
          }

          @if (error()) {
            <div class="error">{{ error() }}</div>
          }

          <form (ngSubmit)="onSubmit()">
            <label>
              Contrasena
              <input
                type="password"
                [(ngModel)]="password"
                name="password"
                required
                autocomplete="current-password"
                autofocus
              />
            </label>

            <button type="submit" [disabled]="loading()">
              {{ loading() ? 'Ingresando...' : 'Ingresar' }}
            </button>
          </form>
        }
      </section>
    </main>
  `,
  styles: `
    .login-screen {
      display: grid;
      min-height: 100vh;
      place-items: center;
      padding: 1.25rem;
      background:
        linear-gradient(180deg, rgba(5, 9, 18, 0.2), var(--bg-primary)),
        radial-gradient(circle at 30% 10%, rgba(88, 166, 255, 0.18), transparent 26rem);
    }
    .profiles {
      width: min(100%, 760px);
      text-align: center;
    }
    .brand {
      margin: 0 0 2rem;
      color: var(--accent);
      font-size: 2rem;
      font-weight: 900;
    }
    h1 {
      margin: 0 0 2rem;
      font-size: clamp(2rem, 7vw, 4rem);
      line-height: 1;
    }
    .profile-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(130px, 180px));
      justify-content: center;
      gap: clamp(1rem, 4vw, 1.75rem);
    }
    .profile {
      display: grid;
      gap: 0.9rem;
      justify-items: center;
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 1.05rem;
      font-weight: 800;
    }
    .avatar {
      display: grid;
      width: min(34vw, 130px);
      max-width: 130px;
      aspect-ratio: 1;
      place-items: center;
      border: 2px solid transparent;
      border-radius: 8px;
      color: white;
      font-size: 3rem;
      font-weight: 900;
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
    }
    .profile:hover .avatar {
      border-color: var(--text-primary);
      transform: scale(1.03);
    }
    .selected {
      display: grid;
      justify-items: center;
      margin-bottom: 1.25rem;
    }
    .avatar.large {
      width: 100px;
      margin-bottom: 0.9rem;
      font-size: 2.4rem;
    }
    .photo-btn {
      margin-bottom: 1.25rem;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: rgba(23, 32, 51, 0.7);
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0.45rem 1rem;
      font-size: 0.8rem;
      font-weight: 800;
      transition: border-color 0.18s, color 0.18s;
    }
    .photo-btn:hover:not(:disabled) {
      border-color: var(--accent);
      color: var(--accent-hover);
    }
    .selected h1 {
      margin-bottom: 0.55rem;
      font-size: clamp(2rem, 6vw, 3.5rem);
    }
    .selected p {
      margin: 0;
      color: var(--text-secondary);
    }
    form {
      display: grid;
      width: min(100%, 380px);
      gap: 1rem;
      margin: 0 auto;
    }
    label {
      display: grid;
      gap: 0.55rem;
      color: var(--text-secondary);
      text-align: left;
      font-size: 0.88rem;
      font-weight: 700;
    }
    input {
      width: 100%;
      padding: 0.85rem 0.95rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-input);
      color: var(--text-primary);
      font-size: 1rem;
      text-align: center;
    }
    input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    form button {
      min-height: 44px;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: #06111f;
      cursor: pointer;
      font-weight: 900;
    }
    form button:hover {
      background: var(--accent-hover);
      transform: translateY(-1px);
    }
    button:disabled {
      cursor: not-allowed;
      opacity: 0.65;
      transform: none;
    }
    .back {
      margin-bottom: 1.5rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.7);
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0.55rem 0.85rem;
      font-weight: 800;
    }
    .back:hover {
      border-color: var(--accent);
      color: var(--accent-hover);
    }
    .error {
      width: min(100%, 380px);
      margin: 0 auto 1rem;
      padding: 0.75rem;
      border: 1px solid rgba(255, 107, 107, 0.45);
      border-radius: var(--radius);
      background: rgba(255, 107, 107, 0.12);
      color: var(--danger);
      font-size: 0.9rem;
    }
    @media (max-width: 480px) {
      .profile-grid {
        grid-template-columns: repeat(2, minmax(110px, 1fr));
      }
      .avatar { font-size: 2.25rem; }
    }
  `,
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  profiles: LoginProfile[] = [
    {
      username: 'kiara',
      displayName: 'Kiara',
      initials: 'K',
      tone: 'linear-gradient(135deg, #2563eb, #38bdf8)',
    },
    {
      username: 'santi',
      displayName: 'Santi',
      initials: 'S',
      tone: 'linear-gradient(135deg, #db2777, #f97316)',
    },
  ];

  selectedProfile = signal<LoginProfile | null>(null);
  password = '';
  loading = signal(false);
  error = signal('');
  savingPhoto = signal(false);
  photoError = signal('');

  private avatarMap = signal<Record<string, string | null>>({});

  ngOnInit() {
    this.authService.getProfiles().subscribe({
      next: (profiles) => {
        const map: Record<string, string | null> = {};
        for (const p of profiles) {
          map[p.username] = p.avatarUrl;
        }
        this.avatarMap.set(map);
      },
    });
  }

  getAvatarDisplay(username: string): { image: string } | null {
    const avatarUrl = this.avatarMap()[username];
    if (avatarUrl === undefined) return null;
    return resolveAvatar(avatarUrl);
  }

  selectProfile(profile: LoginProfile) {
    this.selectedProfile.set(profile);
    this.password = '';
    this.error.set('');
    this.photoError.set('');
  }

  clearProfile() {
    this.selectedProfile.set(null);
    this.password = '';
    this.error.set('');
    this.photoError.set('');
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const profile = this.selectedProfile();
    if (!profile) return;

    this.savingPhoto.set(true);
    this.photoError.set('');

    this.readFileAsDataUrl(file)
      .then((dataUrl) => this.downscaleImage(dataUrl, 256))
      .then((resized) =>
        this.authService.updateProfileAvatar(profile.username, resized).subscribe({
          next: (updated) => {
            this.avatarMap.update((map) => ({ ...map, [updated.username]: updated.avatarUrl }));
            this.savingPhoto.set(false);
            input.value = '';
          },
          error: () => {
            this.savingPhoto.set(false);
            this.photoError.set('No se pudo guardar la foto. Probá con una imagen más chica.');
          },
        }),
      )
      .catch(() => {
        this.savingPhoto.set(false);
        this.photoError.set('No se pudo leer la imagen. Probá con otro archivo.');
      });
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(file);
    });
  }

  private downscaleImage(dataUrl: string, maxSize: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('no canvas ctx'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('image load failed'));
      img.src = dataUrl;
    });
  }

  onSubmit() {
    const profile = this.selectedProfile();
    if (!profile || !this.password) return;

    this.loading.set(true);
    this.error.set('');

    this.authService.login(profile.username, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        const avatarUrl = this.authService.avatarUrl();
        if (!avatarUrl) {
          this.router.navigate(['/avatar']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Contrasena incorrecta para este perfil.');
      },
    });
  }
}
