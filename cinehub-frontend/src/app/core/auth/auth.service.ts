import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginResponse } from '../models/user.model';

export interface ProfileInfo {
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

const API_URL = '/api/v1/auth';
const TOKEN_KEY = 'cinehub_token';
const USER_KEY = 'cinehub_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private currentUser = signal<LoginResponse | null>(this.loadUser());

  isLoggedIn = computed(() => !!this.currentUser());
  username = computed(() => this.currentUser()?.username ?? '');
  displayName = computed(() => this.currentUser()?.displayName ?? '');
  avatarUrl = computed(() => this.currentUser()?.avatarUrl ?? null);
  token = computed(() => this.currentUser()?.token ?? '');

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${API_URL}/login`, { username, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res));
        this.currentUser.set(res);
      }),
    );
  }

  updateAvatar(avatarUrl: string) {
    return this.http.put<LoginResponse>(`${API_URL}/avatar`, { avatarUrl }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res));
        this.currentUser.set(res);
      }),
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.currentUser()?.token ?? null;
  }

  getProfiles(): Observable<ProfileInfo[]> {
    return this.http.get<ProfileInfo[]>(`${API_URL}/profiles`);
  }

  updateProfileAvatar(username: string, avatarUrl: string) {
    return this.http.put<ProfileInfo>(`${API_URL}/profiles/${username}/avatar`, { avatarUrl });
  }

  private loadUser(): LoginResponse | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as LoginResponse;
      if (parsed.token && this.isTokenExpired(parsed.token)) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}
