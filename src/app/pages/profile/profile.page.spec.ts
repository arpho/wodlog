import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfilePage } from './profile.page';
import { UsersService } from 'src/app/services/users/users.service';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { ThemeService } from 'src/app/services/theme/theme.service';
import { Storage } from '@angular/fire/storage';
import { signal } from '@angular/core';
import { ToastController, NavController, provideIonicAngular } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { UserModel } from 'src/app/models/userModel';

describe('ProfilePage', () => {
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockActivityService: jasmine.SpyObj<ActivityService>;
  let unsubscribeSpy: jasmine.Spy;

  beforeEach(async () => {
    unsubscribeSpy = jasmine.createSpy('unsubscribe');
    const loggedUser = new UserModel({
      key: 'user-1',
      firstName: 'Mario',
      lastName: 'Rossi',
      userName: 'mrossi',
      email: 'mario@example.com',
      weight: 78,
      height: 178,
      gender: 'M',
    });

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'updateUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve(loggedUser));
    mockUsersService.updateUser.and.returnValue(Promise.resolve());

    mockActivityService = jasmine.createSpyObj('ActivityService', ['realtimeFetchAllActivities']);
    mockActivityService.realtimeFetchAllActivities.and.returnValue(unsubscribeSpy);

    const mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        provideIonicAngular(),
        { provide: UsersService, useValue: mockUsersService },
        { provide: ActivityService, useValue: mockActivityService },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', [], { currentTheme: signal('system') }) },
        { provide: Storage, useValue: {} },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should render athlete profile details and update user on saveProfile', async () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Mario Rossi');
    expect(fixture.nativeElement.textContent).toContain('78 kg');

    component.toggleEditMode();
    expect(component.isEditMode()).toBeTrue();

    component.updateWeight({ detail: { value: '80' } });
    await component.saveProfile();

    expect(mockUsersService.updateUser).toHaveBeenCalled();
    expect(component.user().weight).toBe(80);
    expect(component.isEditMode()).toBeFalse();
  });

  it('should unsubscribe realtime activities listener on destroy', () => {
    fixture.destroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
