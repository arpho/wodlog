import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { LibraryResultModalComponent } from './library-result-modal.component';
import { LibraryWodResultModel } from 'src/app/models/libraryWod';

describe('LibraryResultModalComponent', () => {
  let component: LibraryResultModalComponent;
  let fixture: ComponentFixture<LibraryResultModalComponent>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['dismiss']);
    mockModalCtrl.dismiss.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [LibraryResultModalComponent],
      providers: [
        provideIonicAngular(),
        { provide: ModalController, useValue: mockModalCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryResultModalComponent);
    component = fixture.componentInstance;
  });

  it('should validate and save a For Time result with numeric seconds', () => {
    component.wodTitle = 'Fran';
    component.scoreType = 'forTime';
    fixture.detectChanges();

    expect(component.canSave()).toBeFalse();

    component.onMinutesChange(4);
    component.onSecondsChange(7);
    component.rpe.set(8);
    expect(component.canSave()).toBeTrue();

    component.save();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(
      jasmine.objectContaining({
        result: '4:07',
        numericValue: 247,
        scoreType: 'forTime',
        rpe: 8,
      }),
      'confirm'
    );
  });

  it('should validate and save a Weight (Kg) result', () => {
    component.wodTitle = 'CrossFit Total';
    component.scoreType = 'weight';
    fixture.detectChanges();

    expect(component.canSave()).toBeFalse();
    component.onWeightChange(320);
    expect(component.canSave()).toBeTrue();

    component.save();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(
      jasmine.objectContaining({
        result: '320 Kg',
        numericValue: 320,
        scoreType: 'weight',
      }),
      'confirm'
    );
  });

  it('should populate existing result for edit and allow deletion', () => {
    component.wodTitle = 'Cindy';
    component.scoreType = 'free';
    component.initialResult = new LibraryWodResultModel({
      id: 'res-1',
      wodKey: 'girl-cindy',
      date: new Date('2026-10-10').getTime(),
      result: '18 rounds + 5 reps',
      scoreType: 'free',
      scaled: true,
      note: 'Band pull-ups',
    });
    fixture.detectChanges();

    expect(component.isEditing()).toBeTrue();
    expect(component.freeText()).toBe('18 rounds + 5 reps');
    expect(component.scaled()).toBeTrue();

    component.remove();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith({ id: 'res-1' }, 'delete');
  });
});
