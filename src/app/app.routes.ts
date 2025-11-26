import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { ReclutadorDashboardComponent } from './pages/reclutador-dashboard/reclutador-dashboard.component';
import { CandidatoDashboardComponent } from './pages/candidato-dashboard/candidato-dashboard.component';
import { ClienteDashboardComponent } from './pages/cliente-dashboard/cliente-dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'reclutador', component: ReclutadorDashboardComponent },
  { path: 'candidato', component: CandidatoDashboardComponent },
  { path: 'cliente', component: ClienteDashboardComponent },
];