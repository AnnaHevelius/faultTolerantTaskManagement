import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnsweringPageComponent } from './question-answer.component';

describe('QuestionAnswerComponent', () => {
  let component: AnsweringPageComponent;
  let fixture: ComponentFixture<AnsweringPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnsweringPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnsweringPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
