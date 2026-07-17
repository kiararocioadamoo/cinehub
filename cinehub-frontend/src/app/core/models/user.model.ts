export interface LoginResponse {
  token: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}
