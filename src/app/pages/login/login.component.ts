import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  isLogin = true; // Alternar entre Login y Registro
  email = '';
  password = '';
  nombre = '';
  rol = 'candidato'; // Valor por defecto
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  async onSubmit() {
    this.loading = true;
    try {
      if (this.isLogin) {
        // LOGIN
        const { error } = await this.auth.signIn(this.email, this.password);
        if (error) throw error;
        await this.redirectUser();
      } else {
        // REGISTRO
        const { error } = await this.auth.signUp(this.email, this.password, this.nombre, this.rol);
        if (error) throw error;
        alert('Registro exitoso. ¡Bienvenido!');
        await this.redirectUser(); 
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      this.loading = false;
    }
  }

  async redirectUser() {
    const perfil = await this.auth.getUserProfile();
    
    if (perfil?.rol === 'reclutador') {
      this.router.navigate(['/reclutador']);
    } else if (perfil?.rol === 'cliente') { 
      this.router.navigate(['/cliente']);
    } else {
      this.router.navigate(['/candidato']);
    }
  }
}