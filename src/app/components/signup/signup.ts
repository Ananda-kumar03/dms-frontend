import { Component } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,           // 2. Add this
  imports: [RouterModule, CommonModule],
  templateUrl: './signup.html'
})
export class SignupComponent {

  alertMessage: string = '';
  alertType: 'success' | 'error' | 'info' = 'success';
  showAlert: boolean = false;

  constructor(private authService: AuthService, private router: Router) {}

  triggerAlert(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.alertMessage = message;
    this.alertType = type;
    this.showAlert = true;
    setTimeout(() => { this.showAlert = false; }, 3000);
  }

  onSignup(name: string,email: string, pass: string) {
    if (!name) {
      this.triggerAlert("Please enter your name", 'error');
      return;
    }
    this.authService.signup({ name, email, password: pass }).subscribe({
      next: (res) => {
        this.triggerAlert('Registration Successful! Please Login.', 'success');
        setTimeout(() => this.router.navigate(['/login']), 1000);
      },
      error: (err) => this.triggerAlert('Signup failed: ' + err.error, 'error')
    });
  }
}