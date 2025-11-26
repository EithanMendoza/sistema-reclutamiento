import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reclutador-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reclutador-dashboard.component.html',
})

export class ReclutadorDashboardComponent implements OnInit {
  vacantes: any[] = [];
  nuevaVacante = {
    titulo: '',
    descripcion: '',
    salario: '',
    empresa_nombre: ''
  };
  loading = false;
  userId: string | undefined;
  // Variables para reportes
  totalVacantes = 0;
  totalContratados = 0;
  totalEntrevistas = 0;
  tasaExito = 0;
  
  constructor(private supabase: SupabaseService, private auth: AuthService) {}

  async ngOnInit() {
    //Obtener ID del usuario actual para saber quién crea la vacante
    const perfil = await this.auth.getUserProfile();
    if (perfil) {
      this.userId = perfil.id;
      this.cargarVacantes();
    }
  }

  // LEER VACANTES (Read)
  async cargarVacantes() {
    //Traer mis vacantes
    const { data: vacantes } = await this.supabase.client
      .from('vacantes')
      .select('*')
      .eq('reclutador_id', this.userId)
      .order('created_at', { ascending: false });
    
    if (vacantes) {
      this.vacantes = vacantes;
      this.totalVacantes = this.vacantes.length;
  
      const vacanteIds = this.vacantes.map(v => v.id);
      
      if (vacanteIds.length > 0) {
        const { data: postulaciones } = await this.supabase.client
          .from('postulaciones')
          .select('estado')
          .in('vacante_id', vacanteIds); 
  
        if (postulaciones) {
          this.totalContratados = postulaciones.filter(p => p.estado === 'contratado').length;
          this.totalEntrevistas = postulaciones.filter(p => p.estado === 'entrevista').length;

          this.tasaExito = this.totalVacantes > 0 
            ? Math.round((this.totalContratados / this.totalVacantes) * 100) 
            : 0;
        }
      }
    }
  }

  // CREAR VACANTE (Create)
  async crearVacante() {
    this.loading = true;
    try {
      const { error } = await this.supabase.client
        .from('vacantes')
        .insert({
          titulo: this.nuevaVacante.titulo,
          descripcion: this.nuevaVacante.descripcion,
          salario: this.nuevaVacante.salario,
          empresa_nombre: this.nuevaVacante.empresa_nombre,
          reclutador_id: this.userId
        });

      if (error) throw error;
      
      alert('Vacante publicada correctamente');
      this.limpiarFormulario();
      this.cargarVacantes();
    } catch (error: any) {
      alert('Error al crear: ' + error.message);
    } finally {
      this.loading = false;
    }
  }

  limpiarFormulario() {
    this.nuevaVacante = { titulo: '', descripcion: '', salario: '', empresa_nombre: '' };
  }

  async salir() {
    await this.auth.signOut();
  }

  // Variables para manejar la vista de candidatos
  postulados: any[] = [];
  vacanteSeleccionadaId: string | null = null;
  modalAbierto = false; 

  async verPostulados(vacanteId: string) {
    this.vacanteSeleccionadaId = vacanteId;
    this.modalAbierto = true; 

    const { data, error } = await this.supabase.client
      .from('postulaciones')
      .select(`
        id,
        estado,
        cv_url,
        created_at,
        profiles:candidato_id ( nombre_completo, email )
      `)
      .eq('vacante_id', vacanteId);

    if (data) {
      this.postulados = data;
      console.log('Candidatos encontrados:', this.postulados);
    }
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.postulados = [];
    this.vacanteSeleccionadaId = null;
  }

  async cambiarEstado(postulacionId: string, nuevoEstado: string) {
    await this.supabase.client
      .from('postulaciones')
      .update({ estado: nuevoEstado })
      .eq('id', postulacionId);
      
    if (this.vacanteSeleccionadaId) {
      this.verPostulados(this.vacanteSeleccionadaId);
    }
  }
}