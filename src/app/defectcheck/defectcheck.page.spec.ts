import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefectcheckPage } from './defectcheck.page';

describe('DefectcheckPage', () => {
  let component: DefectcheckPage;
  let fixture: ComponentFixture<DefectcheckPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DefectcheckPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
