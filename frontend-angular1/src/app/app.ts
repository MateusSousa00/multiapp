import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, UserInfo } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  user: UserInfo | null = null;
  loading = true;
  error = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.checkSession();
  }

  checkSession() {
    this.authService.getSession().subscribe({
      next: (session) => {
        if (session.authenticated && session.user) {
          this.user = session.user;
        } else {
          this.error = 'No active session. Please log in from Next.js or Angular Admin.';
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to validate session. Please log in again.';
        this.loading = false;
      }
    });
  }

  goToNextJs() {
    window.location.href = 'http://localhost:3000/home';
  }

  goToAngularAdmin() {
    window.location.href = 'http://localhost:4201';
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        if (this.user?.role === 'Admin') {
          window.location.href = 'http://localhost:4201';
        } else {
          window.location.href = 'http://localhost:3000';
        }
      },
      error: () => {
        window.location.href = 'http://localhost:3000';
      }
    });
  }
}
