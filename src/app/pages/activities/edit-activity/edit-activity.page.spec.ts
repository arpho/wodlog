import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditActivityPage } from './edit-activity.page';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ActivityModel } from 'src/app/models/activityModel';
import { DialogService } from 'src/app/services/dialog/dialog.service';

describe('EditActivityPage', () => {
  let component: EditActivityPage;
  let fixture: ComponentFixture<EditActivityPage>;
  let mockActivityService: any;
  let mockUsersService: any;

  beforeEach(async () => {
    mockActivityService = jasmine.createSpyObj('ActivityService', ['updateActivity', 'getActivityByKey']);
    mockActivityService.getActivityByKey.and.returnValue(Promise.resolve({}));
    
    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve({ key: 'test' }));

    await TestBed.configureTestingModule({
      imports: [EditActivityPage],
      providers: [
        { provide: ActivityService, useValue: mockActivityService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: DialogService, useValue: jasmine.createSpyObj('DialogService', ['confirm', 'prompt', 'form']) },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParams: of({ activityKey: '123' })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditActivityPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open and close the percentage calculator modal', () => {
    expect(component.isPercentageModalOpen()).toBeFalse();
    component.openPercentageModal();
    expect(component.isPercentageModalOpen()).toBeTrue();
    component.closePercentageModal();
    expect(component.isPercentageModalOpen()).toBeFalse();
  });

  it('should calculate PR percentages using max PR by default and switch to last PR', () => {
    const act = new ActivityModel({
      descrizione: 'Back Squat',
      unity: ' Kg ',
      prList: [
        { id: 1, prestazione: 120, date: 1000, unity: ' Kg ' },
        { id: 2, prestazione: 100, date: 2000, unity: ' Kg ' }
      ]
    });
    component.activity.set(act);
    component.percentage.set(80);

    // Default: max PR (120 Kg) -> 80% = 96 Kg
    expect(component.prSource()).toBe('max');
    expect(component.basePrValue()).toBe(120);
    expect(component.calculatedPrValue()).toBe(96);

    // Switch to last PR (100 Kg) -> 80% = 80 Kg
    component.onPrSourceChange({ detail: { value: 'last' } });
    expect(component.prSource()).toBe('last');
    expect(component.basePrValue()).toBe(100);
    expect(component.calculatedPrValue()).toBe(80);

    // Change percentage to 75% -> 75 Kg
    component.onPercentageChange({ detail: { value: 75 } });
    expect(component.percentage()).toBe(75);
    expect(component.calculatedPrValue()).toBe(75);
  });
});
