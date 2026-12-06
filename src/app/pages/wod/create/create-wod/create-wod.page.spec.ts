import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateWodPage } from './create-wod.page';
import { Router } from '@angular/router';
import { WodService } from 'src/app/services/wod/wod.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ThemeService } from 'src/app/services/theme/theme.service';
import { ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { Functions } from '@angular/fire/functions';
import { signal } from '@angular/core';
import { WodModel } from 'src/app/models/wod';
import { UserModel } from 'src/app/models/userModel';

describe('CreateWodPage', () => {
  let component: CreateWodPage;
  let fixture: ComponentFixture<CreateWodPage>;
  let mockWodService: jasmine.SpyObj<WodService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    mockWodService = jasmine.createSpyObj('WodService', ['createWod']);
    mockWodService.createWod.and.returnValue(Promise.resolve('wod-123'));

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'u1', firstName: 'Mario', lastName: 'Rossi', userName: 'mrossi' }))
    );

    mockRouter = jasmine.createSpyObj('Router', ['navigate', 'navigateByUrl']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve()),
      } as any)
    );

    await TestBed.configureTestingModule({
      imports: [CreateWodPage],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: WodService, useValue: mockWodService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', [], { currentTheme: signal('system') }) },
        { provide: ModalController, useValue: jasmine.createSpyObj('ModalController', ['create']) },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: Functions, useValue: {} },
        provideIonicAngular(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateWodPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and render wod form', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-wod-form')).not.toBeNull();
  });

  it('should auto-generate title, attach creator info, create WOD, and navigate to edit-wod', async () => {
    const wod = new WodModel({ title: '', date: new Date('2026-12-06').getTime(), wod: ['10 Burpees'] });
    component.createWodAndSetTitle(wod);
    await new Promise((r) => setTimeout(r, 0));

    expect(wod.title).toContain('wod di ');
    expect(wod.userKey).toBe('u1');
    expect(wod.creatorName).toBe('Mario Rossi');
    expect(mockWodService.createWod).toHaveBeenCalledWith(wod);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-wod?wodKey=wod-123');
  });
});
