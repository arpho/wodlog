import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  ModalController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { WodLibraryDetailPage } from './wod-library-detail.page';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';
import { UsersService } from 'src/app/services/users/users.service';
import { LibraryWodModel, LibraryWodResultModel } from 'src/app/models/libraryWod';
import { ActivityModel } from 'src/app/models/activityModel';
import { PrModel } from 'src/app/models/Pr';
import { UserModel } from 'src/app/models/userModel';

describe('WodLibraryDetailPage', () => {
  let component: WodLibraryDetailPage;
  let fixture: ComponentFixture<WodLibraryDetailPage>;
  let mockLibraryService: jasmine.SpyObj<WodLibraryService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockRouter: jasmine.SpyObj<Router>;
  let unsubWodSpy: jasmine.Spy;
  let unsubResultsSpy: jasmine.Spy;

  const canonicalFran = new LibraryWodModel({
    title: 'Fran',
    girl: true,
    scoreType: 'forTime',
    isCanonical: true,
    wod: ['21-15-9', 'Thrusters 43/30 kg', 'Pull-ups'],
  }).setKey('girl-fran');

  const olderResult = new LibraryWodResultModel({
    id: 'r1',
    wodKey: 'girl-fran',
    date: new Date('2026-01-10').getTime(),
    result: '4:30',
    numericValue: 270,
    scoreType: 'forTime',
  });

  const newerResult = new LibraryWodResultModel({
    id: 'r2',
    wodKey: 'girl-fran',
    date: new Date('2026-06-15').getTime(),
    result: '3:50',
    numericValue: 230,
    scoreType: 'forTime',
    syncedPrId: 1001,
  });

  beforeEach(async () => {
    unsubWodSpy = jasmine.createSpy('unsubWod');
    unsubResultsSpy = jasmine.createSpy('unsubResults');

    mockLibraryService = jasmine.createSpyObj('WodLibraryService', [
      'realtimeFetchWodByKey',
      'realtimeFetchWodResults',
      'findMatchingPrActivity',
      'saveWodResult',
      'deleteWodResult',
      'syncResultToPr',
      'updateCanonicalWod',
      'deleteCanonicalWod',
      'updateUserWod',
      'deleteUserWod',
    ]);
    mockLibraryService.realtimeFetchWodByKey.and.callFake((_uid, _scope, _key, cb) => {
      cb(canonicalFran);
      return unsubWodSpy;
    });
    mockLibraryService.realtimeFetchWodResults.and.callFake((_uid, _key, cb) => {
      cb([olderResult, newerResult]);
      return unsubResultsSpy;
    });
    mockLibraryService.findMatchingPrActivity.and.returnValue(
      Promise.resolve(
        new ActivityModel({
          descrizione: 'Fran',
          unity: ' sec ',
          girl: true,
          prList: [
            new PrModel({ id: 1001, date: newerResult.date, prestazione: 230, unity: ' sec ' }),
            new PrModel({ id: 999, date: new Date('2025-05-01').getTime(), prestazione: 310, unity: ' sec ' }),
          ],
        }).setKey('act-fran')
      )
    );
    mockLibraryService.saveWodResult.and.returnValue(Promise.resolve('r-new'));
    mockLibraryService.deleteWodResult.and.returnValue(Promise.resolve());
    mockLibraryService.syncResultToPr.and.returnValue(
      Promise.resolve({ isNewRecord: false, createdActivity: false, activityKey: 'act-fran', prId: 2026 })
    );

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'u1', firstName: 'Mario', role: 'editor' }))
    );

    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [WodLibraryDetailPage],
      providers: [
        provideIonicAngular(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (k: string) => (k === 'scope' ? 'canonical' : 'girl-fran'),
              },
            },
          },
        },
        { provide: Router, useValue: mockRouter },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
        { provide: WodLibraryService, useValue: mockLibraryService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WodLibraryDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
  });

  it('should merge library results with non-duplicate PR history sorted newest-first', () => {
    const merged = component.mergedResults();
    // r2 (2026-06-15, syncedPrId=1001 deduplicates PR #1001), r1 (2026-01-10), pr-999 (2025-05-01)
    expect(merged.map((r) => r.id)).toEqual(['r2', 'r1', 'pr-999']);
    expect(merged[2].fromPr).toBeTrue();
    expect(merged[2].result).toBe('5:10');
  });

  it('should restrict editing of canonical WODs strictly to superuser', () => {
    // Logged user is 'editor' -> cannot edit canonical WOD
    expect(component.canEditWod()).toBeFalse();

    // Superuser -> can edit canonical WOD
    component.loggedUser.set(new UserModel({ key: 'su-1', role: 'superuser' }));
    expect(component.canEditWod()).toBeTrue();
  });

  it('should prompt for PR sync confirmation when saving a syncable result and call syncResultToPr on confirm', async () => {
    const freshResult = new LibraryWodResultModel({
      date: new Date('2026-12-07').getTime(),
      result: '3:20',
      numericValue: 200,
      scoreType: 'forTime',
    });

    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(
          Promise.resolve({ role: 'confirm', data: freshResult })
        ),
      } as any)
    );

    let confirmSyncHandler: (() => void) | undefined;
    mockAlertCtrl.create.and.callFake(async (opts: any) => {
      confirmSyncHandler = opts.buttons[1].handler;
      return { present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any;
    });

    await component.openResultModal();
    expect(mockLibraryService.saveWodResult).toHaveBeenCalledWith('u1', 'girl-fran', freshResult);
    expect(mockAlertCtrl.create).toHaveBeenCalled();

    confirmSyncHandler!();
    await new Promise((r) => setTimeout(r, 0));

    expect(mockLibraryService.syncResultToPr).toHaveBeenCalledWith('u1', canonicalFran, freshResult);
  });

  it('should unsubscribe listeners on destroy', () => {
    fixture.destroy();
    expect(unsubWodSpy).toHaveBeenCalled();
    expect(unsubResultsSpy).toHaveBeenCalled();
  });
});
