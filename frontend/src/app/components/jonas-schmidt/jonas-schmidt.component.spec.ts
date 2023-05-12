import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JonasSchmidtComponent } from './jonas-schmidt.component';

describe('JonasSchmidtComponent', () => {
  let component: JonasSchmidtComponent;
  let fixture: ComponentFixture<JonasSchmidtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JonasSchmidtComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JonasSchmidtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
