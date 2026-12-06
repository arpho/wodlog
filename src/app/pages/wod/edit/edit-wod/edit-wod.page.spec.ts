import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditWodPage } from './edit-wod.page';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { WodService } from 'src/app/services/wod/wod.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ResultsService } from 'src/app/services/results/results.service';
import { ThemeService } from 'src/app/services/theme/theme.service';
import {
  AlertController,
  ModalController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { Functions } from '@angular/fire/functions';
import { signal } from '@angular/core';
import { WodModel } from 'src/app/models/wod';
import { UserModel } from 'src/app/models/userModel';

describe('EditWodPage', () => {
  let component: EditWodPage;
  let fixture: ComponentFixture<EditWodPage>;
  let mockWodService: jasmine.SpyObj<WodService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockResultsService: jasmine.SpyObj<ResultsService>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    const existingWod = new WodModel({ title: 'Fran', wod: ['21-15-9 Thrusters & Pull-ups'] }).setKey('123');
    mockWodService = jasmine.createSpyObj('WodService', ['getWodByKey', 'updateWod', 'deleteWod']);
    mockWodService.getWodByKey.and.returnValue(Promise.resolve(existingWod));
    mockWodService.updateWod.and.returnValue(Promise.resolve());
    mockWodService.deleteWod.and.returnValue(Promise.resolve());

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve(new UserModel({ key: 'test' })));

    mockResultsService = jasmine.createSpyObj('ResultsService', ['getResult']);
    mockResultsService.getResult.and.returnValue(Promise.resolve([{ key: 'r1', result: '3:15' } as any]));

    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockAlertCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ role: 'cancel' })),
      } as any)
    );

    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [EditWodPage],
      providers: [
        { provide: ActivatedRoute, useValue: { queryParams: of({ wodKey: '123' }) } },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate', 'navigateByUrl']) },
        { provide: WodService, useValue: mockWodService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ResultsService, useValue: mockResultsService },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', [], { currentTheme: signal('system') }) },
        { provide: ModalController, useValue: jasmine.createSpyObj('ModalController', ['create']) },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: Functions, useValue: {} },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack', 'navigateForward']) },
        provideIonicAngular(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditWodPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
  });

  it('should load WOD by key and render title in DOM', () => {
    expect(component).toBeTruthy();
    expect(mockWodService.getWodByKey).toHaveBeenCalledWith('123');
    expect(component.title()).toBe('Editing Fran');
    expect(fixture.nativeElement.textContent).toContain('Editing Fran');
  });

  it('should update WOD via service', async () => {
    const updated = new WodModel({ title: 'Fran RX' }).setKey('123');
    component.updateWod(updated);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockWodService.updateWod).toHaveBeenCalledWith(updated);
  });

  it('should delete WOD when user confirms alert', async () => {
    let confirmHandler: (() => void) | undefined;
    mockAlertCtrl.create.and.callFake(async (opts: any) => {
      confirmHandler = opts.buttons[1].handler;
      return { present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any;
    });

    await component.deleteWod('123');
    expect(confirmHandler).toBeDefined();
    confirmHandler!();
    await new Promise((r) => setTimeout(r, 0));
    expect(mockWodService.deleteWod).toHaveBeenCalledWith(component.Wod);
  });
});
