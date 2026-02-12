import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {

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

  onLogin(email: string, pass: string) {
  this.authService.login({ email, password: pass }).subscribe({
    next: (res: any) => {
      localStorage.setItem('token', res.token); // Save the token for later!
      localStorage.setItem('userId', res.userId);
      localStorage.setItem('userName', res.userName);
      localStorage.setItem('userEmail', res.userEmail);
      this.triggerAlert('Login successful', 'success');
      setTimeout(() => this.router.navigate(['/dashboard']), 2000); // We will create this next
    },
    error: (err) => {
      const errorMsg = err.error?.message || err.error || 'Invalid credentials';
      this.triggerAlert('Login failed: ' + errorMsg, 'error');
    }
  });
}

}
