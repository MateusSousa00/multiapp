import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserInfo {
  name: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: UserInfo;
}

export interface SessionResponse {
  authenticated: boolean;
  user?: UserInfo;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {}

  loginWithEmail(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login-email`, {
      email,
      password
    }, {
      withCredentials: true
    });
  }

  getSession(): Observable<SessionResponse> {
    return this.http.get<SessionResponse>(`${this.apiUrl}/session`, {
      withCredentials: true
    });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, {
      withCredentials: true
    });
  }
}
