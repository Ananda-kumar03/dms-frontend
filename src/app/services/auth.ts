import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'https://dms-backend-4gt7.onrender.com/api/auth';

  constructor(private http: HttpClient) {}

  signup(user: any) {
    return this.http.post(`${this.apiUrl}/signup`, user);
  }

  login(user: any) {
    return this.http.post(`${this.apiUrl}/login`, user);
  }
}