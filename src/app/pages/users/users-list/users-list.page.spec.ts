import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  LoadingController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { DialogService } from 'src/app/services/dialog/dialog.service';
import { of } from 'rxjs';
import { UsersListPage } from './users-list.page';
import { UsersService } from 'src/app/services/users/users.service';
import { UserModel } from 'src/app/models/userModel';

describe('UsersListPage', () => {
  let component: UsersListPage;
  let fixture: ComponentFixture<UsersListPage>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockDialogService: jasmine.SpyObj<DialogService>;

  const sampleUsers = [
    new UserModel({ key: 'u1', firstName: 'Coach', lastName: 'Admin', email: 'coach@box.it', role: 'editor', enabled: true }),
    new UserModel({ key: 'u2', firstName: 'Luca', lastName: 'Bianchi', email: 'luca@box.it', role: 'user', enabled: false }),
    new UserModel({ key: 'u3', firstName: 'Boss', lastName: 'Global', email: 'boss@box.it', role: 'superuser', enabled: true }),
  ];

  beforeEach(async () => {
    mockUsersService = jasmine.createSpyObj('UsersService', ['getUsersList', 'getLoggedUser', 'deleteUser', 'logout']);
    mockUsersService.getUsersList.and.returnValue(of(sampleUsers));
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve(sampleUsers[0]));
    mockUsersService.deleteUser.and.returnValue(Promise.resolve({ success: true }));

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockDialogService = jasmine.createSpyObj('DialogService', ['confirm']);
    mockDialogService.confirm.and.returnValue(Promise.resolve(false));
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
      imports: [UsersListPage],
      providers: [
        provideIonicAngular(),
        { provide: UsersService, useValue: mockUsersService },
        { provide: Router, useValue: mockRouter },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
        { provide: DialogService, useValue: mockDialogService },
        { provide: LoadingController, useValue: mockLoadingCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render athlete cards and filter by search, role (including superuser), and enabled state', () => {
    expect(fixture.nativeElement.querySelectorAll('.user-card').length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Superuser');

    component.roleFilter.set('superuser');
    expect(component.filteredUsers().map((u) => u.key)).toEqual(['u3']);

    component.roleFilter.set('editor');
    expect(component.filteredUsers().map((u) => u.key)).toEqual(['u1']);

    component.roleFilter.set('all');
    component.enabledFilter.set('false');
    expect(component.filteredUsers().map((u) => u.key)).toEqual(['u2']);

    component.enabledFilter.set('all');
    component.searchQuery.set('luca');
    expect(component.filteredUsers().map((u) => u.key)).toEqual(['u2']);
  });

  it('should navigate to privileges and delete user after confirmation', async () => {
    component.viewUserPrivileges(sampleUsers[1]);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/users', 'u2', 'privilegies']);

    mockDialogService.confirm.and.returnValue(Promise.resolve(true));

    await component.confirmDeleteUser({ stopPropagation: jasmine.createSpy() } as any, sampleUsers[1]);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockUsersService.deleteUser).toHaveBeenCalledWith('u2');
  });
});

