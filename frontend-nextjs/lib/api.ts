const API_BASE_URL = 'http://localhost:5000';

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

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  async loginWithPhone(phone: string, otp: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login-phone', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    });
  }

  async loginWithEmail(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login-email', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getSession(): Promise<SessionResponse> {
    return this.request<SessionResponse>('/api/auth/session');
  }

  async logout(): Promise<void> {
    await this.request('/api/auth/logout', {
      method: 'POST',
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
