import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResultHandlerComponent } from './result-handler.component';
import { ResultsService } from 'src/app/services/results/results.service';
import { UsersService } from 'src/app/services/users/users.service';
import { ToastController, ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { DialogService } from 'src/app/services/dialog/dialog.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ResultsModel } from 'src/app/models/results';

describe('ResultHandlerComponent', () => {
  let component: ResultHandlerComponent;
  let fixture: ComponentFixture<ResultHandlerComponent>;
  let mockResultsService: jasmine.SpyObj<ResultsService>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockDialogService: jasmine.SpyObj<DialogService>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockResultsService = jasmine.createSpyObj('ResultsService', ['getResult', 'setResult', 'updateResult']);
    mockResultsService.getResult.and.returnValue(Promise.resolve([]));
    mockResultsService.setResult.and.returnValue(Promise.resolve());
    mockResultsService.updateResult.and.returnValue(Promise.resolve());

    mockUsersService = jasmine.createSpyObj('UsersService', ['getLoggedUser']);
    mockUsersService.getLoggedUser.and.returnValue(Promise.resolve({ key: 'test' } as any));

    mockDialogService = jasmine.createSpyObj('DialogService', ['confirm']);
    mockDialogService.confirm.and.returnValue(Promise.resolve(false));

    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);
    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );
    mockRouter = jasmine.createSpyObj('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      imports: [ResultHandlerComponent],
      providers: [
        provideIonicAngular(),
        { provide: ResultsService, useValue: mockResultsService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: DialogService, useValue: mockDialogService },
        { provide: ToastController, useValue: mockToastCtrl },
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: { queryParams: of({}) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultHandlerComponent);
    component = fixture.componentInstance;
    component.userKey = 'test';
    component.wodKey = 'wod';
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and show result with RPE bars in DOM', () => {
    expect(component).toBeTruthy();
    component.Result.set(new ResultsModel({ key: 'r1', result: '12:30', rating: 8 }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('12:30');
    expect(fixture.nativeElement.querySelector('.rpe-inline')).not.toBeNull();
  });

  it('should prompt once for new result when ask4newResult is true and no result exists', async () => {
    component.ask4newResult = true;
    await component.ngOnChanges({});
    await component.ngOnChanges({});
    expect(mockDialogService.confirm).toHaveBeenCalledTimes(1);
  });

  it('should create and update WOD results through modal', async () => {
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(
          Promise.resolve({ role: 'confirm', data: { result: '10:45', date: '2026-12-06', rating: 9, note: 'RX' } })
        ),
      } as any)
    );

    await component.setResult();
    await new Promise((r) => setTimeout(r, 0));
    expect(mockResultsService.setResult).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/wods-list');

    component.Result.set(new ResultsModel({ key: 'res-1', result: '10:45', rating: 9 }));
    await component.updateResult();
    await new Promise((r) => setTimeout(r, 0));
    expect(mockResultsService.updateResult).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
  });
});
