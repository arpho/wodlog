import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateActivityPage } from './create-activity.page';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { UsersService } from 'src/app/services/users/users.service';
import { Router } from '@angular/router';
import { ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { ActivityModel } from 'src/app/models/activityModel';
import { UserModel } from 'src/app/models/userModel';

describe('CreateActivityPage', () => {
  let component: CreateActivityPage;
  let fixture: ComponentFixture<CreateActivityPage>;
  let mockActivityService: jasmine.SpyObj<ActivityService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    mockActivityService = jasmine.createSpyObj('ActivityService', ['create']);
    mockActivityService.create.and.returnValue(Promise.resolve({}) as any);

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve(new UserModel({ key: 'user-1' })));

    mockRouter = jasmine.createSpyObj('Router', ['navigate', 'navigateByUrl']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [CreateActivityPage],
      providers: [
        provideIonicAngular(),
        { provide: ActivityService, useValue: mockActivityService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: Router, useValue: mockRouter },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateActivityPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and render activity form', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-activity-form')).not.toBeNull();
  });

  it('should create a new PR activity and redirect to /home', async () => {
    const activity = new ActivityModel({ descrizione: 'Snatch', unity: ' Kg ' });
    await component.createActivity(activity);
    await new Promise((r) => setTimeout(r, 0));

    expect(mockActivityService.create).toHaveBeenCalledWith('user-1', activity);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
  });
});
