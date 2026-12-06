import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { TrainingSessionModalComponent } from './training-session-modal.component';
import { TrainingSessionModel } from 'src/app/models/training';

describe('TrainingSessionModalComponent', () => {
  let component: TrainingSessionModalComponent;
  let fixture: ComponentFixture<TrainingSessionModalComponent>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['dismiss']);
    mockModalCtrl.dismiss.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [TrainingSessionModalComponent],
      providers: [
        provideIonicAngular(),
        { provide: ModalController, useValue: mockModalCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainingSessionModalComponent);
    component = fixture.componentInstance;
    component.skillName = 'Corsa';
    fixture.detectChanges();
  });

  it('should render create mode UI and validate notes before enabling save', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Nuova sessione');
    expect(el.textContent).toContain('Corsa');
    expect(el.textContent).toContain('Non impostato');
    expect(component.canSave()).toBeFalse();

    component.notes.set('Intervalli 6x400m');
    fixture.detectChanges();
    expect(component.canSave()).toBeTrue();
  });

  it('should save a new session with optional RPE and allow clearing RPE', () => {
    component.dateStr.set('2026-12-06');
    component.notes.set('Lungo veloce 10km');
    component.rpe.set(8);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('8/10');

    component.clearRpe();
    expect(component.rpe()).toBe(0);

    component.save();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(
      jasmine.objectContaining({
        notes: 'Lungo veloce 10km',
        rpe: null,
      }),
      'confirm'
    );
  });

  it('should render edit mode UI and support updating and deleting an existing session', () => {
    const editFixture = TestBed.createComponent(TrainingSessionModalComponent);
    const editComp = editFixture.componentInstance;
    editComp.skillName = 'Corsa';
    editComp.initialSession = new TrainingSessionModel({
      id: 'sess-99',
      date: new Date('2026-12-01').getTime(),
      notes: 'Progressivo 8km',
      rpe: 7,
    });
    editFixture.detectChanges();

    const el: HTMLElement = editFixture.nativeElement;
    expect(editComp.isEditing()).toBeTrue();
    expect(el.textContent).toContain('Modifica sessione');
    expect(el.textContent).toContain('Elimina sessione');
    expect(editComp.notes()).toBe('Progressivo 8km');
    expect(editComp.rpe()).toBe(7);

    editComp.remove();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith({ id: 'sess-99' }, 'delete');

    editComp.cancel();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(null, 'cancel');
  });
});
