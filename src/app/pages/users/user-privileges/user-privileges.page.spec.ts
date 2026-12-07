import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  LoadingController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { Functions } from '@angular/fire/functions';
import { UserPrivilegesPage } from './user-privileges.page';
import { UsersService } from 'src/app/services/users/users.service';
import { UserModel } from 'src/app/models/userModel';

describe('UserPrivilegesPage', () => {
  let component: UserPrivilegesPage;
  let fixture: ComponentFixture<UserPrivilegesPage>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;

  const targetUser = new UserModel({
    key: 'u2',
    firstName: 'Luca',
    lastName: 'Bianchi',
    email: 'luca@box.it',
    role: 'user',
    enabled: false,
  });

  beforeEach(async () => {
    mockUsersService = jasmine.createSpyObj('UsersService', ['getUserByUid', 'getLoggedUser', 'dismissNotification', 'deleteUser', 'logout']);
    mockUsersService.getUserByUid.and.returnValue(Promise.resolve(targetUser));
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve(targetUser));
    mockUsersService.deleteUser.and.returnValue(Promise.resolve({ success: true }));

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    const mockLoadingCtrl = jasmine.createSpyObj('LoadingController', ['create']);
    mockLoadingCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        dismiss: jasmine.createSpy('dismiss').and.returnValue(Promise.resolve()),
      } as any)
    );
    const mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [UserPrivilegesPage],
      providers: [
        provideIonicAngular(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'u2' } } } },
        { provide: Router, useValue: mockRouter },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
        { provide: UsersService, useValue: mockUsersService },
        { provide: Functions, useValue: {} },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: LoadingController, useValue: mockLoadingCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserPrivilegesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
  });

  it('should load target user profile and render details in DOM', () => {
    expect(component.userProfile()?.email).toBe('luca@box.it');
    expect(component.selectedRole()).toBe('user');
    expect(component.isEnabled()).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('Luca Bianchi');
  });

  it('should delete user on confirm and navigate back to /users', async () => {
    let deleteHandler: (() => void) | undefined;
    mockAlertCtrl.create.and.callFake(async (opts: any) => {
      deleteHandler = opts.buttons[1].handler;
      return { present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any;
    });

    await component.confirmDeleteUser();
    deleteHandler!();
    await new Promise((r) => setTimeout(r, 0));

    expect(mockUsersService.deleteUser).toHaveBeenCalledWith('u2');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/users']);
  });

  it('should prevent non-superuser from managing a superuser target', () => {
    component.isCallerSuperuser.set(false);
    component.userProfile.set(new UserModel({ key: 'su-1', role: 'superuser', email: 'boss@box.it' }));
    expect(component.canManageTarget()).toBeFalse();

    component.isCallerSuperuser.set(true);
    expect(component.canManageTarget()).toBeTrue();
  });
});

