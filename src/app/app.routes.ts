import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { SignupComponent } from './components/signup/signup';
import { DashboardComponent } from './components/dashboard/dashboard';
import { LandingComponent } from './components/landing/landing';

export const routes: Routes = [
    { path: '', component: LandingComponent },
  { path: 'login', component: Login },
  { path: 'signup', component: SignupComponent },
  { path: 'dashboard', component: DashboardComponent },
{ path: '**', redirectTo: '' } // Default page
];