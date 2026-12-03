import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { PrTableComponent } from './pr-table.component';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ActivityModel } from 'src/app/models/activityModel';

describe('PrTableComponent', () => {
  let component: PrTableComponent;
  let fixture: ComponentFixture<PrTableComponent>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivityService: jasmine.SpyObj<ActivityService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockAlert: { present: jasmine.Spy; onDidDismiss: jasmine.Spy };

  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj('Router', ['navigateByUrl']);
    mockActivityService = jasmine.createSpyObj('ActivityService', ['update', 'delete']);
    mockActivityService.update.and.returnValue(Promise.resolve());

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve({ key: 'user-1' } as any));

    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    mockAlert = {
      present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
      onDidDismiss: jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ role: 'cancel' })),
    };
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockAlertCtrl.create.and.returnValue(Promise.resolve(mockAlert as any));

    await TestBed.configureTestingModule({
      imports: [PrTableComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ActivityService, useValue: mockActivityService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: AlertController, useValue: mockAlertCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PrTableComponent);
    component = fixture.componentInstance;
    component.prList = [];
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should ask to view PR detail after adding a new PR and navigate on confirm', async () => {
    const activity = new ActivityModel({
      descrizione: 'Back Squat',
      unity: ' Kg ',
      prList: [{ id: 1, prestazione: 120, date: 1000, unity: ' Kg ' }],
    }).setKey('act-1');

    mockAlert.onDidDismiss.and.returnValue(Promise.resolve({ role: 'confirm' }));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 100; // Not a new record

    await component.savePr();

    expect(mockActivityService.update).toHaveBeenCalledWith('user-1', activity);
    expect(mockAlertCtrl.create).toHaveBeenCalled();
    expect(mockAlert.present).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-activity?activityKey=act-1');
  });

  it('should not navigate when user declines viewing PR detail', async () => {
    const activity = new ActivityModel({
      descrizione: 'Back Squat',
      unity: ' Kg ',
      prList: [{ id: 1, prestazione: 120, date: 1000, unity: ' Kg ' }],
    }).setKey('act-1');

    mockAlert.onDidDismiss.and.returnValue(Promise.resolve({ role: 'cancel' }));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 100;

    await component.savePr();

    expect(mockAlertCtrl.create).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should wait for trophy celebration before asking to view PR detail on new absolute record', async () => {
    const activity = new ActivityModel({
      descrizione: 'Deadlift',
      unity: ' Kg ',
      prList: [{ id: 1, prestazione: 140, date: 1000, unity: ' Kg ' }],
    }).setKey('act-2');

    let resolveCelebration!: () => void;
    const celebrationPromise = new Promise<void>((resolve) => {
      resolveCelebration = resolve;
    });
    spyOn(component, 'triggerCelebration').and.returnValue(celebrationPromise);
    mockAlert.onDidDismiss.and.returnValue(Promise.resolve({ role: 'confirm' }));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 160; // New record!

    const savePromise = component.savePr();
    await Promise.resolve();
    await Promise.resolve();

    expect(component.triggerCelebration).toHaveBeenCalled();
    expect(mockAlertCtrl.create).not.toHaveBeenCalled();

    resolveCelebration();
    await savePromise;

    expect(mockAlertCtrl.create).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-activity?activityKey=act-2');
  });
});

