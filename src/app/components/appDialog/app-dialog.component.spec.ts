import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { AppDialogComponent } from './app-dialog.component';

describe('AppDialogComponent', () => {
  let component: AppDialogComponent;
  let fixture: ComponentFixture<AppDialogComponent>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['dismiss']);
    mockModalCtrl.dismiss.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [AppDialogComponent],
      providers: [
        provideIonicAngular(),
        { provide: ModalController, useValue: mockModalCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppDialogComponent);
    component = fixture.componentInstance;
  });

  it('should render confirm dialog with tone icon and dismiss with confirm/cancel', () => {
    component.title = 'Elimina WOD';
    component.message = 'Sei sicuro?';
    component.tone = 'danger';
    component.confirmText = 'Elimina';
    component.cancelText = 'Annulla';
    fixture.detectChanges();

    expect(component.resolvedIcon()).toBe('trash-outline');
    expect(fixture.nativeElement.textContent).toContain('Elimina WOD');
    expect(fixture.nativeElement.textContent).toContain('Sei sicuro?');

    const confirmBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-confirm');
    confirmBtn.click();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(true, 'confirm');

    const cancelBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-cancel');
    cancelBtn.click();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(null, 'cancel');
  });

  it('should enforce required validation on prompt fields and dismiss with entered values', () => {
    component.title = 'Nuovo allenamento';
    component.fields = [
      { name: 'value', label: 'Nome', type: 'text', required: true, value: '' },
    ];
    fixture.detectChanges();

    expect(component.canConfirm()).toBeFalse();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.dialog-input');
    input.value = 'Corsa';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.canConfirm()).toBeTrue();
    component.confirm();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith({ value: 'Corsa' }, 'confirm');
  });
});
