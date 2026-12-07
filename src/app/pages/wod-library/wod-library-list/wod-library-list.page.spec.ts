import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ModalController,
  NavController,
  ToastController,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { WodLibraryListPage } from './wod-library-list.page';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';
import { UsersService } from 'src/app/services/users/users.service';
import { LibraryWodModel } from 'src/app/models/libraryWod';
import { UserModel } from 'src/app/models/userModel';

describe('WodLibraryListPage', () => {
  let component: WodLibraryListPage;
  let fixture: ComponentFixture<WodLibraryListPage>;
  let mockLibraryService: jasmine.SpyObj<WodLibraryService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockRouter: jasmine.SpyObj<Router>;
  let unsubCanonicalSpy: jasmine.Spy;
  let unsubUserSpy: jasmine.Spy;

  const canonicalFran = new LibraryWodModel({
    title: 'Fran',
    girl: true,
    scoreType: 'forTime',
    isCanonical: true,
    wod: ['21-15-9 Thrusters & Pull-ups'],
  }).setKey('girl-fran');

  const personalWod = new LibraryWodModel({
    title: 'My Engine',
    isCanonical: false,
    wod: ['5000m Row'],
  }).setKey('pers-1');

  const sharedWod = new LibraryWodModel({
    title: 'Partner Chipper',
    isCanonical: false,
    wod: ['100 Wall Balls'],
    sharedBy: { uid: 'u9', name: 'Marco', email: 'marco@box.it', sharedAt: Date.now() },
  }).setKey('pers-2');

  beforeEach(async () => {
    unsubCanonicalSpy = jasmine.createSpy('unsubCanonical');
    unsubUserSpy = jasmine.createSpy('unsubUser');

    mockLibraryService = jasmine.createSpyObj('WodLibraryService', [
      'realtimeFetchCanonicalWods',
      'realtimeFetchUserLibrary',
      'createUserWod',
      'createCanonicalWod',
    ]);
    mockLibraryService.realtimeFetchCanonicalWods.and.callFake((cb) => {
      cb([canonicalFran]);
      return unsubCanonicalSpy;
    });
    mockLibraryService.realtimeFetchUserLibrary.and.callFake((_uid, cb) => {
      cb([personalWod, sharedWod]);
      return unsubUserSpy;
    });
    mockLibraryService.createUserWod.and.returnValue(Promise.resolve('new-user-key'));
    mockLibraryService.createCanonicalWod.and.returnValue(Promise.resolve('new-canon-key'));

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser', 'logout']);
    mockUsersService.getLoggedUser.and.returnValue(
      Promise.resolve(new UserModel({ key: 'u1', firstName: 'Mario', role: 'user' }))
    );

    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [WodLibraryListPage],
      providers: [
        provideIonicAngular(),
        { provide: WodLibraryService, useValue: mockLibraryService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: Router, useValue: mockRouter },
        { provide: NavController, useValue: jasmine.createSpyObj('NavController', ['navigateBack']) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WodLibraryListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
  });

  it('should render merged canonical and personal WODs and support category/search filtering', () => {
    expect(component.allWods().length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Fran');
    expect(fixture.nativeElement.textContent).toContain('Condiviso da Marco');

    component.setFilter('personal');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['pers-1']);

    component.setFilter('shared');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['pers-2']);

    component.setFilter('girl');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['girl-fran']);

    component.setFilter('all');
    component.searchText.set('row');
    expect(component.filteredWods().map((w) => w.key)).toEqual(['pers-1']);
  });

  it('should navigate to WOD detail and create canonical WOD only when superuser', async () => {
    component.openDetail(canonicalFran);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/wod-library', 'canonical', 'girl-fran']);

    const newCanonical = new LibraryWodModel({ title: 'Helen', girl: true, isCanonical: true });
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(
          Promise.resolve({ role: 'confirm', data: newCanonical })
        ),
      } as any)
    );

    // Regular user: cannot create canonical even if flag set
    await component.openCreateModal();
    expect(mockLibraryService.createUserWod).toHaveBeenCalledWith('u1', newCanonical);
    expect(mockLibraryService.createCanonicalWod).not.toHaveBeenCalled();

    // Superuser: creates canonical WOD
    component.loggedUser.set(new UserModel({ key: 'su-1', role: 'superuser' }));
    await component.openCreateModal();
    expect(mockLibraryService.createCanonicalWod).toHaveBeenCalledWith(newCanonical);
  });

  it('should unsubscribe both realtime listeners on destroy', () => {
    fixture.destroy();
    expect(unsubCanonicalSpy).toHaveBeenCalled();
    expect(unsubUserSpy).toHaveBeenCalled();
  });
});
