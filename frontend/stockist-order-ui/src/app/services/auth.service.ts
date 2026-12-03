import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { LoginResponse } from '../models';

const API = 'http://localhost:5080/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${API}/auth/login`, { username, password })
      .pipe(tap(response => sessionStorage.setItem('access_token', response.token)));
  }
  logout() { sessionStorage.removeItem('access_token'); }
  isLoggedIn() { return !!sessionStorage.getItem('access_token'); }
}
