import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BjarneKlarComponent } from './bjarne-klar.component';

describe('BjarneKlarComponent', () => {
  let component: BjarneKlarComponent;
  let fixture: ComponentFixture<BjarneKlarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BjarneKlarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BjarneKlarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
