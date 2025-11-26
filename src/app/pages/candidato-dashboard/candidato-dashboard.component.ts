import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-candidato-dashboard',
  standalone: true,
  imports: [CommonModule], // No necesitamos forms aquí por ahora
  templateUrl: './candidato-dashboard.component.html',
})

export class CandidatoDashboardComponent implements OnInit {
  vacantes: any[] = [];
  userId: string = '';
  loading: string | null = null; // Para saber qué vacante se está procesando
  notificaciones: any[] = [];
  drawerAbierto: boolean = false; // Estado del drawer de notificaciones
  constructor(private supabase: SupabaseService, private auth: AuthService) {}

  async ngOnInit() {
    const perfil = await this.auth.getUserProfile();
    if (perfil) {
      this.userId = perfil.id;
      this.cargarVacantes();
      this.cargarNotificaciones();
    }
  }

  async cargarVacantes() {
    // Traemos vacantes y verificamos si ya me postulé 
    const { data: vacantes } = await this.supabase.client
      .from('vacantes')
      .select('*')
      .eq('estado', 'abierta');

    // Traemos mis postulaciones para no dejarme postular doble
    const { data: misPostulaciones } = await this.supabase.client
      .from('postulaciones')
      .select('vacante_id')
      .eq('candidato_id', this.userId);

    const idsPostulados = new Set(misPostulaciones?.map(p => p.vacante_id));

    // Marcamos cuáles ya tienen postulación
    this.vacantes = vacantes?.map(v => ({
      ...v,
      yaPostulado: idsPostulados.has(v.id)
    })) || [];
  }

  // AL SUBIR ARCHIVO (Input File change)
  async onFileSelected(event: any, vacanteId: string) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Solo se aceptan archivos PDF');
      return;
    }

    this.loading = vacanteId; // Activar spinner en esa tarjeta

    try {
      // 1. Subir archivo al Bucket 'cvs'
      // Nombre único: id_usuario + fecha + nombre_archivo
      const filePath = `${this.userId}_${Date.now()}_${file.name}`;
      
      const { data: uploadData, error: uploadError } = await this.supabase.client.storage
        .from('cvs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Obtener URL pública
      const { data: { publicUrl } } = this.supabase.client.storage
        .from('cvs')
        .getPublicUrl(filePath);

      // 3. Crear registro en la tabla postulaciones
      const { error: dbError } = await this.supabase.client
        .from('postulaciones')
        .insert({
          vacante_id: vacanteId,
          candidato_id: this.userId,
          cv_url: publicUrl,
          estado: 'recibido'
        });

      if (dbError) throw dbError;

      alert('¡Postulación enviada con éxito!');
      this.cargarVacantes(); // Refrescar para bloquear el botón

    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      this.loading = null;
    }
  }

  async cargarNotificaciones() {
    const { data: notis } = await this.supabase.client
      .from('notificaciones')
      .select('*')
      .eq('usuario_id', this.userId)
      .order('created_at', { ascending: false });

    this.notificaciones = notis || [];
  }

  //Abrir/Cerrar Drawer
  toggleDrawer() {
    this.drawerAbierto = !this.drawerAbierto;
  }

  // Eliminar notificación de Supabase
  async eliminarNotificacion(id: string) {
    await this.supabase.client
      .from('notificaciones')
      .delete()
      .eq('id', id);
    
    // Recargar la lista para que desaparezca visualmente
    this.cargarNotificaciones(); 
  }

  async salir() {
    await this.auth.signOut();
  }
}