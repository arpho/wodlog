import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivityFormComponent } from './activity-form.component';
import { ActivityModel } from 'src/app/models/activityModel';
import { Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';

describe('ActivityFormComponent', () => {
  let component: ActivityFormComponent;
  let fixture: ComponentFixture<ActivityFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityFormComponent],
      providers: [
        provideIonicAngular(),
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityFormComponent);
    component = fixture.componentInstance;
    component.activity = new ActivityModel({ descrizione: 'Back Squat', unity: ' Kg ' });
    fixture.detectChanges();
  });

  it('should display RM / for time labels based on unity toggle and emit on submit', () => {
    expect(component).toBeTruthy();
    expect(component.showUnity()).toBe('RM');

    component.setUnity({ detail: { checked: true } } as any);
    expect(component.showUnity()).toBe('for time');

    const emitted: ActivityModel[] = [];
    component.submitActivity.subscribe((act) => emitted.push(act));
    component.setDescrizione({ target: { value: '500m Row' } });
    component.submit();

    expect(emitted.length).toBe(1);
    expect(emitted[0].descrizione).toBe('500m Row');
    expect(emitted[0].unity).toBe(' sec ');
  });
});
