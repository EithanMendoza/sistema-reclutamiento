import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-cliente-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cliente-dashboard.component.html',
})

export class ClienteDashboardComponent implements OnInit {
  vacantes: any[] = [];
  postulados: any[] = [];
  vacanteSeleccionada: any = null;

  // Variables para estadísticas
  totalVacantes = 0;
  totalCandidatos = 0;
  candidatosEnProceso = 0;

  constructor(private supabase: SupabaseService) {}

  async ngOnInit() {
    this.cargarVacantes();
  }

  async cargarVacantes() {
    const { data: vacantes } = await this.supabase.client
      .from('vacantes')
      .select('*')
      .order('created_at', { ascending: false });
  
    if (vacantes) {
      this.vacantes = vacantes;
      this.totalVacantes = this.vacantes.length;
  
      //Calcular estadísticas globales
      const vacanteIds = this.vacantes.map(v => v.id);
      
      if (vacanteIds.length > 0) {
        const { data: postulaciones } = await this.supabase.client
          .from('postulaciones')
          .select('estado')
          .in('vacante_id', vacanteIds);
  
        if (postulaciones) {
          this.totalCandidatos = postulaciones.length;
          
          // Consideramos "En Proceso" a los que ya pasaron a entrevista, prueba u oferta
          this.candidatosEnProceso = postulaciones.filter(p => 
            ['entrevista', 'prueba', 'oferta'].includes(p.estado)
          ).length;
        }
      }
    }
  }

  async verAvance(vacante: any) {
    this.vacanteSeleccionada = vacante;
    // Traer candidatos filtrados
    const { data } = await this.supabase.client
      .from('postulaciones')
      .select('estado, profiles(nombre_completo, email)')
      .eq('vacante_id', vacante.id);

    if (data) this.postulados = data;
  }

  cerrarModal() {
    this.vacanteSeleccionada = null;
    this.postulados = [];
  }
}