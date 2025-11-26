import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclutadorDashboardComponent } from './reclutador-dashboard.component';

describe('ReclutadorDashboardComponent', () => {
  let component: ReclutadorDashboardComponent;
  let fixture: ComponentFixture<ReclutadorDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReclutadorDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclutadorDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
