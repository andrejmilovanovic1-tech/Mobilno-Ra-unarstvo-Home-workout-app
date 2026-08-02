import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { UserProfile } from '../models/user-profile.model';

interface AuthResponse {
  idToken: string;
  email: string;
  refreshToken: string;
  expiresIn: string;
  localId: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private token: string | null = null;
  private userId: string | null = null;
  private userEmail: string | null = null;

  constructor(private http: HttpClient) {}

  register(email: string, password: string) {
    const url = `${environment.firebaseAuthUrl}:signUp?key=${environment.firebaseApiKey}`;

    return this.http.post<AuthResponse>(url, {
      email: email,
      password: password,
      returnSecureToken: true
    });
  }

  login(email: string, password: string) {
    const url = `${environment.firebaseAuthUrl}:signInWithPassword?key=${environment.firebaseApiKey}`;

    return this.http.post<AuthResponse>(url, {
      email: email,
      password: password,
      returnSecureToken: true
    });
  }

  saveAuthData(response: AuthResponse) {
    this.token = response.idToken;
    this.userId = response.localId;
    this.userEmail = response.email;

    localStorage.setItem('token', response.idToken);
    localStorage.setItem('userId', response.localId);
    localStorage.setItem('userEmail', response.email);
  }

  getToken() {
    return this.token || localStorage.getItem('token');
  }

  getUserId() {
    return this.userId || localStorage.getItem('userId');
  }

  getUserEmail() {
    return this.userEmail || localStorage.getItem('userEmail');
  }

  logout() {
    this.token = null;
    this.userId = null;
    this.userEmail = null;

    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
  }

  isAuthenticated() {
    return !!this.getToken();
  }

  createUserProfile(userId: string, email: string, username: string) {
  const token = this.getToken();

  const profile: UserProfile = {
    username,
    email,
    createdAt: new Date().toISOString()
  };

  const url = `${environment.firebaseDatabaseUrl}/users/${userId}.json?auth=${token}`;

  return this.http.put(url, profile);
}

 saveUsername(username: string) {
  localStorage.setItem('username', username);
}

getUsername() {
  return localStorage.getItem('username');
}

getUserProfile() {
  const token = this.getToken();
  const userId = this.getUserId();

  const url = `${environment.firebaseDatabaseUrl}/users/${userId}.json?auth=${token}`;

  return this.http.get<UserProfile>(url);
}
}