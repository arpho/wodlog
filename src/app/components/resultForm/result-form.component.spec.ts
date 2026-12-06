import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { ResultFormComponent } from './result-form.component';

describe('ResultFormComponent', () => {
  let component: ResultFormComponent;
  let fixture: ComponentFixture<ResultFormComponent>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['dismiss']);
    await TestBed.configureTestingModule({
      imports: [ResultFormComponent],
      providers: [
        provideIonicAngular(),
        { provide: ModalController, useValue: mockModalCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultFormComponent);
    component = fixture.componentInstance;
    component.initialResult = '14:20';
    component.initialDate = '2026-12-06';
    component.initialRating = 7;
    component.initialNote = 'RX';
    fixture.detectChanges();
  });

  it('should initialize inputs and dismiss with confirm payload on save', () => {
    expect(component.resultStr()).toBe('14:20');
    expect(component.rating()).toBe(7);
    expect(fixture.nativeElement.textContent).toContain('Risultato WOD');

    component.save();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(
      { result: '14:20', date: '2026-12-06', rating: 7, note: 'RX' },
      'confirm'
    );

    component.cancel();
    expect(mockModalCtrl.dismiss).toHaveBeenCalledWith(null, 'cancel');
  });
});
