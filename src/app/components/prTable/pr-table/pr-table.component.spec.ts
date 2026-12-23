import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular/standalone';
import { PrTableComponent } from './pr-table.component';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { UsersService } from 'src/app/services/users/users.service';
import { DialogService } from 'src/app/services/dialog/dialog.service';
import { ActivityModel } from 'src/app/models/activityModel';

describe('PrTableComponent', () => {
  let component: PrTableComponent;
  let fixture: ComponentFixture<PrTableComponent>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivityService: jasmine.SpyObj<ActivityService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockDialogService: jasmine.SpyObj<DialogService>;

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

    mockDialogService = jasmine.createSpyObj('DialogService', ['confirm']);
    mockDialogService.confirm.and.returnValue(Promise.resolve(false));

    await TestBed.configureTestingModule({
      imports: [PrTableComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ActivityService, useValue: mockActivityService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: DialogService, useValue: mockDialogService },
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

    mockDialogService.confirm.and.returnValue(Promise.resolve(true));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 100; // Not a new record

    await component.savePr();

    expect(mockActivityService.update).toHaveBeenCalledWith('user-1', activity);
    expect(mockDialogService.confirm).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-activity?activityKey=act-1');
  });

  it('should not navigate when user declines viewing PR detail', async () => {
    const activity = new ActivityModel({
      descrizione: 'Back Squat',
      unity: ' Kg ',
      prList: [{ id: 1, prestazione: 120, date: 1000, unity: ' Kg ' }],
    }).setKey('act-1');

    mockDialogService.confirm.and.returnValue(Promise.resolve(false));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 100;

    await component.savePr();

    expect(mockDialogService.confirm).toHaveBeenCalled();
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
    mockDialogService.confirm.and.returnValue(Promise.resolve(true));

    component.selectedActivity = activity;
    component.addPr(activity);
    component.modalPr.prestazione = 160; // New record!

    const savePromise = component.savePr();
    await Promise.resolve();
    await Promise.resolve();

    expect(component.triggerCelebration).toHaveBeenCalled();
    expect(mockDialogService.confirm).not.toHaveBeenCalled();

    resolveCelebration();
    await savePromise;

    expect(mockDialogService.confirm).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-activity?activityKey=act-2');
  });

  it('should filter PR list by search term and delete activity when confirmed', async () => {
    const squat = new ActivityModel({ descrizione: 'Back Squat', unity: ' Kg ' }).setKey('a1');
    const clean = new ActivityModel({ descrizione: 'Power Clean', unity: ' Kg ' }).setKey('a2');
    component.prList = [squat, clean];
    fixture.detectChanges();

    component.search({ detail: { value: 'squat' } });
    expect(component.prList.filter(component.filter).map((a) => a.key)).toEqual(['a1']);

    mockActivityService.delete.and.returnValue(Promise.resolve());
    mockDialogService.confirm.and.returnValue(Promise.resolve(true));
    await component.deletePr(squat);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockActivityService.delete).toHaveBeenCalledWith('user-1', squat);
  });
});

