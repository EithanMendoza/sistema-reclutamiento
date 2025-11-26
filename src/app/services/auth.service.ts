import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private supabase: SupabaseService, private router: Router) { }

  // Registro: Envía metadatos para que el Trigger cree el perfil en la tabla 'profiles'
  async signUp(email: string, password: string, nombre: string, rol: string) {
    const { data, error } = await this.supabase.client.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre: nombre, 
          rol: rol        
        }
      }
    });
    return { data, error };
  }

  // Login
  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.client.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  }

  // Cerrar sesión
  async signOut() {
    await this.supabase.client.auth.signOut();
    this.router.navigate(['/login']);
  }

  // Obtener perfil (para saber a dónde redirigir)
  async getUserProfile() {
    const user = await this.supabase.client.auth.getUser();
    if (user.data.user) {
      const { data } = await this.supabase.client
        .from('profiles')
        .select('*')
        .eq('id', user.data.user.id)
        .single();
      return data;
    }
    return null;
  }
}