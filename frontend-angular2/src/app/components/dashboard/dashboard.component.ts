import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, UserInfo } from '../../services/auth.service';

interface Application {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  user: UserInfo | null = null;
  loading = true;
  applications: Application[] = [
    {
      id: 1,
      title: 'John Doe - User Application',
      description: 'Standard user access request',
      status: 'pending',
      date: '2025-10-23'
    },
    {
      id: 2,
      title: 'Jane Smith - Premium Access',
      description: 'Premium tier subscription request',
      status: 'approved',
      date: '2025-10-22'
    },
    {
      id: 3,
      title: 'Bob Johnson - API Access',
      description: 'Developer API key request',
      status: 'pending',
      date: '2025-10-21'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkSession();
  }

  checkSession() {
    this.authService.getSession().subscribe({
      next: (session) => {
        if (session.authenticated && session.user) {
          this.user = session.user;
        } else {
          this.router.navigate(['/']);
        }
        this.loading = false;
      },
      error: () => {
        this.router.navigate(['/']);
      }
    });
  }

  viewApplication(app: Application) {
    window.location.href = 'http://localhost:4200';
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: () => {
        this.router.navigate(['/']);
      }
    });
  }
}
