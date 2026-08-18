import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { AvatarUploadService } from '../../services/avatar-upload.service';
import { resolveAvatar } from '../../utils/resolve-avatar';
import { LoginProfile, ProfilePickerComponent } from '../../components/profile-picker/profile-picker.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ProfilePickerComponent],
  template: `
    <main class="login-screen">
      <section class="profiles" aria-label="Elegir perfil">
        <p class="brand">Cine<span>Hub</span></p>

        @if (!selectedProfile()) {
          <h1>Quien va a mirar?</h1>
          <app-profile-picker
            [profiles]="profiles"
            [avatarImages]="avatarImages()"
            (select)="selectProfile($event)"
          />
        } @else {
          <button type="button" class="back" (click)="clearProfile()">Cambiar perfil</button>

          <div class="selected">
            @if (avatarImages()[selectedProfile()!.username]; as image) {
              <span class="avatar large avatar-img">
                <img [src]="image" [alt]="selectedProfile()!.displayName" />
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
        radial-gradient(circle at 30% 10%, rgba(242, 169, 59, 0.16), transparent 26rem);
    }
    .profiles {
      width: min(100%, 760px);
      text-align: center;
    }
    .brand {
      margin: 0 0 2rem;
      font-family: var(--font-display);
      color: var(--text-primary);
      font-size: 2.2rem;
      letter-spacing: 0.04em;
    }
    .brand span { color: var(--accent); }
    h1 {
      margin: 0 0 2rem;
      font-size: clamp(2rem, 7vw, 4rem);
      line-height: 1;
    }
    .selected {
      display: grid;
      justify-items: center;
      margin-bottom: 1.25rem;
    }
    .avatar {
      display: grid;
      place-items: center;
      border-radius: 50%;
      color: white;
      font-family: var(--font-body);
      font-weight: 800;
      box-shadow: var(--shadow);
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
    .avatar.large {
      width: 100px;
      aspect-ratio: 1;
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
      color: var(--accent-ink);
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
  `,
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private avatarUpload = inject(AvatarUploadService);
  private router = inject(Router);

  profiles: LoginProfile[] = [
    {
      username: 'santi',
      displayName: 'Santi',
      initials: 'S',
      tone: 'var(--avatar-gradient-warm)',
    },
    {
      username: 'kiara',
      displayName: 'Kiara',
      initials: 'K',
      tone: 'var(--avatar-gradient-cool)',
    },
  ];

  selectedProfile = signal<LoginProfile | null>(null);
  password = '';
  loading = signal(false);
  error = signal('');
  savingPhoto = signal(false);
  photoError = signal('');

  private avatarMap = signal<Record<string, string | null>>({});

  avatarImages = computed<Record<string, string | null>>(() => {
    const images: Record<string, string | null> = {};
    for (const profile of this.profiles) {
      images[profile.username] = resolveAvatar(this.avatarMap()[profile.username] ?? null)?.image ?? null;
    }
    return images;
  });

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

    this.avatarUpload
      .prepareAvatar(file, 256)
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
