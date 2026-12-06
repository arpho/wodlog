import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  ModalController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { TrainingDetailPage } from './training-detail.page';
import { TrainingService } from 'src/app/services/training/training.service';
import { UsersService } from 'src/app/services/users/users.service';
import { TrainingSessionModel, TrainingSkillModel } from 'src/app/models/training';
import { UserModel } from 'src/app/models/userModel';

describe('TrainingDetailPage', () => {
  let component: TrainingDetailPage;
  let fixture: ComponentFixture<TrainingDetailPage>;
  let mockTrainingService: jasmine.SpyObj<TrainingService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let unsubscribeSpy: jasmine.Spy;

  const sampleSkill = new TrainingSkillModel({
    name: 'Corsa',
    sessions: {
      s1: { date: new Date('2026-11-28').getTime(), notes: 'Intervalli 8x400m', rpe: 9 },
      s2: { date: new Date('2026-12-05').getTime(), notes: 'Lungo veloce 10km' },
    },
  }).setKey('corsa');

  beforeEach(async () => {
    unsubscribeSpy = jasmine.createSpy('unsubscribe');

    mockTrainingService = jasmine.createSpyObj('TrainingService', [
      'realtimeFetchSkillByKey',
      'saveSession',
      'deleteSession',
      'renameSkill',
    ]);
    mockTrainingService.realtimeFetchSkillByKey.and.callFake((_u, _k, cb) => {
      cb(sampleSkill);
      return unsubscribeSpy;
    });
    mockTrainingService.saveSession.and.returnValue(Promise.resolve());
    mockTrainingService.deleteSession.and.returnValue(Promise.resolve());

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'user-1', email: 'test@example.com' }))
    );

    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [TrainingDetailPage],
      providers: [
        provideIonicAngular(),
        { provide: TrainingService, useValue: mockTrainingService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (param: string) => (param === 'skillKey' ? 'corsa' : null),
              },
            },
          },
        },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainingDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should load skill and order sessions descending by date (and newest first on same day)', () => {
    expect(component).toBeTruthy();
    expect(component.skill()?.name).toBe('Corsa');
    expect(component.filteredSessions().map((s) => s.id)).toEqual(['s2', 's1']);

    const sameDay = new Date('2026-12-06').getTime();
    component.skill.set(
      new TrainingSkillModel({
        name: 'Corsa',
        sessions: {
          '1000-a': { date: sameDay, notes: 'Mattina' },
          '2000-b': { date: sameDay, notes: 'Sera' },
        },
      }).setKey('corsa')
    );
    expect(component.filteredSessions().map((s) => s.id)).toEqual(['2000-b', '1000-a']);
  });

  it('should filter sessions by note text', () => {
    component.onSearchInput({ detail: { value: 'intervalli' } });
    expect(component.filteredSessions().length).toBe(1);
    expect(component.filteredSessions()[0].id).toBe('s1');
  });

  it('should save a new session returned by the modal', async () => {
    const created = new TrainingSessionModel({
      date: new Date('2026-12-06').getTime(),
      notes: 'Progressivo 8km',
    });
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine
          .createSpy('onDidDismiss')
          .and.returnValue(Promise.resolve({ data: created, role: 'confirm' })),
      } as any)
    );

    await component.openSessionModal();
    expect(mockTrainingService.saveSession).toHaveBeenCalledWith(
      'user-1',
      'corsa',
      created
    );
  });

  it('should unsubscribe from realtime skill listener on destroy', () => {
    fixture.destroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
