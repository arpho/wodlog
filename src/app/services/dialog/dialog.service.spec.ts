import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { DialogService } from './dialog.service';
import { AppDialogComponent } from 'src/app/components/appDialog/app-dialog.component';

describe('DialogService', () => {
  let service: DialogService;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(() => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['create']);

    TestBed.configureTestingModule({
      providers: [
        DialogService,
        { provide: ModalController, useValue: mockModalCtrl },
      ],
    });

    service = TestBed.inject(DialogService);
  });

  it('should open AppDialogComponent with app-glass-dialog class and return boolean on confirm()', async () => {
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(Promise.resolve({ role: 'confirm', data: true })),
      } as any)
    );

    const result = await service.confirm({
      title: 'Elimina',
      message: 'Procedere?',
      tone: 'danger',
    });

    expect(result).toBeTrue();
    expect(mockModalCtrl.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        component: AppDialogComponent,
        cssClass: 'app-glass-dialog',
      })
    );
  });

  it('should trim and return value on prompt(), or null when cancelled', async () => {
    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(
          Promise.resolve({ role: 'confirm', data: { value: '  Double Unders  ' } })
        ),
      } as any)
    );

    const entered = await service.prompt({ title: 'Nuovo' });
    expect(entered).toBe('Double Unders');

    mockModalCtrl.create.and.returnValue(
      Promise.resolve({
        present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
        onWillDismiss: jasmine.createSpy('onWillDismiss').and.returnValue(
          Promise.resolve({ role: 'cancel', data: null })
        ),
      } as any)
    );

    const cancelled = await service.prompt({ title: 'Nuovo' });
    expect(cancelled).toBeNull();
  });
});
