import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListWodPage } from './list-wod.page';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { WodService } from 'src/app/services/wod/wod.service';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ResultsService } from 'src/app/services/results/results.service';
import { ThemeService } from 'src/app/services/theme/theme.service';
import { signal } from '@angular/core';
import { AlertController, ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { WodModel } from 'src/app/models/wod';
import { UserModel } from 'src/app/models/userModel';

describe('ListWodPage', () => {
  let component: ListWodPage;
  let fixture: ComponentFixture<ListWodPage>;
  let mockWodService: jasmine.SpyObj<WodService>;
  let mockWodLibraryService: jasmine.SpyObj<WodLibraryService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockResultsService: jasmine.SpyObj<ResultsService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockAlertCtrl: jasmine.SpyObj<AlertController>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let unsubscribeSpy: jasmine.Spy;

  beforeEach(async () => {
    unsubscribeSpy = jasmine.createSpy('unsubscribe');
    mockWodService = jasmine.createSpyObj('WodService', ['fetchWodsRealtime', 'deleteWod', 'rateWod']);
    mockWodService.fetchWodsRealtime.and.returnValue(unsubscribeSpy);
    mockWodService.deleteWod.and.returnValue(Promise.resolve());
    mockWodService.rateWod.and.returnValue(Promise.resolve());

    mockWodLibraryService = jasmine.createSpyObj('WodLibraryService', ['copyBoxWodToLibrary']);
    mockWodLibraryService.copyBoxWodToLibrary.and.returnValue(Promise.resolve('copied-key'));

    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'user-1', firstName: 'Test', role: 'user' }))
    );

    mockResultsService = jasmine.createSpyObj('ResultsService', ['getResult']);
    mockResultsService.getResult.and.returnValue(Promise.resolve([]));

    mockRouter = jasmine.createSpyObj('Router', ['navigate', 'navigateByUrl']);
    mockAlertCtrl = jasmine.createSpyObj('AlertController', ['create']);
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);

    await TestBed.configureTestingModule({
      imports: [ListWodPage],
      providers: [
        provideIonicAngular(),
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: { queryParams: of({}) } },
        { provide: WodService, useValue: mockWodService },
        { provide: WodLibraryService, useValue: mockWodLibraryService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ResultsService, useValue: mockResultsService },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', [], { currentTheme: signal('system') }) },
        { provide: AlertController, useValue: mockAlertCtrl },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListWodPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and sort filteredWods from most recent to oldest date', () => {
    expect(component).toBeTruthy();
    component.wods.set([
      new WodModel({ title: 'Old', date: new Date('2026-01-01').getTime() }).setKey('old'),
      new WodModel({ title: 'Newest', date: new Date('2026-12-06').getTime() }).setKey('newest'),
      new WodModel({ title: 'Mid', date: new Date('2026-06-15').getTime() }).setKey('mid'),
    ]);

    expect(component.filteredWods().map((w) => w.key)).toEqual(['newest', 'mid', 'old']);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Newest');
  });

  it('should filter WODs by Hero/Girl/Benchmark flags, date, and search text', () => {
    component.wods.set([
      new WodModel({
        title: 'Murph',
        hero: true,
        date: new Date('2026-12-01').getTime(),
        wod: ['100 Pull-ups'],
        note: 'With vest',
        creatorName: 'Coach',
      }).setKey('m'),
      new WodModel({
        title: 'Fran',
        girl: true,
        benchmark: true,
        date: new Date('2026-12-05').getTime(),
        wod: ['21-15-9 Thrusters'],
      }).setKey('f'),
    ]);

    component.filterHero.set(true);
    expect(component.filteredWods().map((w) => w.key)).toEqual(['m']);

    component.filterHero.set(false);
    component.filterGirl.set(true);
    component.filterBenchmark.set(true);
    expect(component.filteredWods().map((w) => w.key)).toEqual(['f']);

    component.filterGirl.set(false);
    component.filterBenchmark.set(false);
    component.searchText.set('vest');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['m']);

    component.searchText.set('');
    component.filterDate.set('2026-12-05');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['f']);
  });

  it('should enforce edit ownership rules and support delete & rating', async () => {
    const ownWod = new WodModel({ title: 'Mine', userKey: 'user-1' }).setKey('w1');
    const otherWod = new WodModel({ title: 'Other', userKey: 'user-2' }).setKey('w2');

    component.editWod(otherWod);
    expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();

    component.editWod(ownWod);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/edit-wod?wodKey=w1');

    // Delete WOD
    let deleteHandler: (() => void) | undefined;
    mockAlertCtrl.create.and.callFake(async (opts: any) => {
      deleteHandler = opts.buttons[1].handler;
      return { present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any;
    });
    await component.deleteWod(ownWod);
    deleteHandler!();
    expect(mockWodService.deleteWod).toHaveBeenCalledWith(ownWod);

    // Rate WOD
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(Promise.resolve({ role: 'confirm', data: { rating: 5 } })),
      } as any)
    );
    await component.rateWod(ownWod);
    expect(mockWodService.rateWod).toHaveBeenCalledWith('w1', 'user-1', 5);
  });

  it('should copy a Box WOD into the user library and allow superuser to edit any WOD', async () => {
    const boxWod = new WodModel({ title: 'Box Monday', userKey: 'coach-1', wod: ['100 Burpees'] }).setKey('bw-1');
    await component.copyToLibrary(boxWod);
    expect(mockWodLibraryService.copyBoxWodToLibrary).toHaveBeenCalledWith('user-1', boxWod);
    expect(mockToastCtrl.create).toHaveBeenCalled();

    component.user = new UserModel({ key: 'su-1', role: 'superuser' });
    expect(component.canManageWod(boxWod)).toBeTrue();
  });

  it('should unsubscribe from realtime WOD listener on destroy', () => {
    fixture.destroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
