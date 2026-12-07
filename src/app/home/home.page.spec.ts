import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePage } from './home.page';
import { UsersService } from '../services/users/users.service';
import { ThemeService } from '../services/theme/theme.service';
import { NotificationService } from '../services/notification/notification.service';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { UserModel } from '../models/userModel';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'getPendingNotifications', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'test', firstName: 'Test', lastName: 'User', role: 'editor' }))
    );
    mockUsersService.getPendingNotifications.and.returnValue(of([{ key: 'n1', read: false }]));

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideIonicAngular(),
        { provide: UsersService, useValue: mockUsersService },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', [], { currentTheme: signal('system') }) },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['showNotification']) },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should render Pr, WOD del Box, Libreria WOD, Allenamenti, Gestione Utenti squares and notification banner for editor', () => {
    expect(component).toBeTruthy();
    const squares = Array.from(fixture.nativeElement.querySelectorAll('app-home-square')).map(
      (el: any) => el.getAttribute('title')
    );
    expect(squares).toEqual(['Pr', 'WOD del Box', 'Libreria WOD', 'Allenamenti', 'Gestione Utenti']);
    expect(component.pendingNotificationsCount()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('1 utenti in attesa di abilitazione');
  });

  it('should recognize superuser as admin with Gestione Utenti access', () => {
    component.user = new UserModel({ key: 'su', firstName: 'Super', lastName: 'Admin', role: 'superuser' });
    expect(component.isAdmin).toBeTrue();
  });
});
