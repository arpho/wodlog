import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ActionSheetController,
  AlertController,
  ModalController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { TrainingsListPage } from './trainings-list.page';
import { TrainingService } from 'src/app/services/training/training.service';
import { UsersService } from 'src/app/services/users/users.service';
import { TrainingSessionModel, TrainingSkillModel } from 'src/app/models/training';
import { UserModel } from 'src/app/models/userModel';

describe('TrainingsListPage', () => {
  let component: TrainingsListPage;
  let fixture: ComponentFixture<TrainingsListPage>;
  let mockTrainingService: jasmine.SpyObj<TrainingService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let unsubscribeSpy: jasmine.Spy;

  const sampleSkills = [
    new TrainingSkillModel({
      name: 'Double Unders',
      sessions: {
        s1: { date: new Date('2026-11-10').getTime(), notes: '100 unbroken' },
      },
    }).setKey('du'),
    new TrainingSkillModel({
      name: 'Corsa',
      sessions: {
        s2: { date: new Date('2026-12-05').getTime(), notes: 'Lungo veloce', rpe: 8 },
      },
    }).setKey('corsa'),
    new TrainingSkillModel({
      name: 'Nuoto',
    }).setKey('nuoto'),
  ];

  beforeEach(async () => {
    unsubscribeSpy = jasmine.createSpy('unsubscribe');

    mockTrainingService = jasmine.createSpyObj('TrainingService', [
      'realtimeFetchAllSkills',
      'createSkill',
      'renameSkill',
      'deleteSkill',
      'saveSession',
    ]);
    mockTrainingService.realtimeFetchAllSkills.and.callFake((_userKey, cb) => {
      cb(sampleSkills);
      return unsubscribeSpy;
    });
    mockTrainingService.saveSession.and.returnValue(Promise.resolve());
    mockTrainingService.createSkill.and.returnValue(Promise.resolve('new-key'));

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'user-1', email: 'test@example.com' }))
    );

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [TrainingsListPage],
      providers: [
        provideIonicAngular(),
        { provide: TrainingService, useValue: mockTrainingService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: Router, useValue: mockRouter },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: ActionSheetController, useValue: jasmine.createSpyObj('ActionSheetController', ['create']) },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainingsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and sort skills by most recent training session date and creation date', () => {
    expect(component).toBeTruthy();
    expect(component.loading()).toBeFalse();
    expect(component.filteredSkills().map((s) => s.key)).toEqual([
      'corsa',
      'du',
      'nuoto',
    ]);

    const olderEmpty = new TrainingSkillModel({ name: 'Alpha', createdAt: 1000 }).setKey('a');
    const newerEmpty = new TrainingSkillModel({ name: 'Beta', createdAt: 2000 }).setKey('b');
    component.skills.set([olderEmpty, newerEmpty]);
    expect(component.filteredSkills().map((s) => s.key)).toEqual(['b', 'a']);
  });

  it('should filter skills by search query', () => {
    component.onSearchInput({ detail: { value: 'corsa' } });
    expect(component.filteredSkills().length).toBe(1);
    expect(component.filteredSkills()[0].name).toBe('Corsa');
  });

  it('should quick-add a session via modal and save it', async () => {
    const newSession = new TrainingSessionModel({
      date: new Date('2026-12-06').getTime(),
      notes: 'Intervalli 6x400m',
      rpe: 7,
    });
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine
          .createSpy('onDidDismiss')
          .and.returnValue(Promise.resolve({ data: newSession, role: 'confirm' })),
      } as any)
    );

    const stopPropagation = jasmine.createSpy('stopPropagation');
    await component.quickAddSession({ stopPropagation } as any, sampleSkills[1]);

    expect(stopPropagation).toHaveBeenCalled();
    expect(mockTrainingService.saveSession).toHaveBeenCalledWith(
      'user-1',
      'corsa',
      newSession
    );
  });

  it('should render skill cards with last training date and empty state in DOM', () => {
    fixture.detectChanges();
    const cards = fixture.nativeElement.querySelectorAll('.skill-card');
    expect(cards.length).toBe(3);
    expect(cards[0].textContent).toContain('Corsa');
    expect(cards[0].textContent).toContain('Ultimo allenamento:');
    expect(cards[0].textContent).toContain('Lungo veloce');
    expect(cards[2].textContent).toContain('Nuoto');
    expect(cards[2].textContent).toContain('Nessuna sessione registrata');

    component.skills.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nessun allenamento configurato');
  });

  it('should create a new skill via alert dialog', async () => {
    mockAlertCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine
          .createSpy('onDidDismiss')
          .and.returnValue(Promise.resolve({ role: 'confirm', data: { values: { name: 'Rematore' } } })),
      } as any)
    );

    await component.createSkill();
    expect(mockTrainingService.createSkill).toHaveBeenCalledWith('user-1', 'Rematore');
  });

  it('should rename and delete a skill via action sheet handlers', async () => {
    const actionSheetCtrl = TestBed.inject(ActionSheetController) as jasmine.SpyObj<ActionSheetController>;
    let capturedButtons: any[] = [];
    actionSheetCtrl.create.and.callFake(async (opts: any) => {
      capturedButtons = opts.buttons;
      return { present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any;
    });

    mockTrainingService.renameSkill.and.returnValue(Promise.resolve());
    mockTrainingService.deleteSkill.and.returnValue(Promise.resolve());

    await component.openActions({ stopPropagation: jasmine.createSpy() } as any, sampleSkills[1]);

    // Rename
    mockAlertCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine
          .createSpy('onDidDismiss')
          .and.returnValue(Promise.resolve({ role: 'confirm', data: { values: { name: 'Corsa Outdoor' } } })),
      } as any)
    );
    const renameBtn = capturedButtons.find((b) => b.text === 'Rinomina');
    renameBtn.handler();
    await new Promise((r) => setTimeout(r, 0));
    expect(mockTrainingService.renameSkill).toHaveBeenCalledWith('user-1', 'corsa', 'Corsa Outdoor');

    // Delete
    mockAlertCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onDidDismiss: jasmine
          .createSpy('onDidDismiss')
          .and.returnValue(Promise.resolve({ role: 'destructive' })),
      } as any)
    );
    const deleteBtn = capturedButtons.find((b) => b.text === 'Elimina');
    deleteBtn.handler();
    await new Promise((r) => setTimeout(r, 0));
    expect(mockTrainingService.deleteSkill).toHaveBeenCalledWith('user-1', 'corsa');
  });

  it('should navigate to skill detail when opening a skill', () => {
    component.openSkillDetail(sampleSkills[1]);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/trainings', 'corsa']);
  });

  it('should unsubscribe from realtime listener on destroy', () => {
    fixture.destroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});

