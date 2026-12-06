import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { PrListComponent } from './pr-list.component';
import { PrModel } from 'src/app/models/Pr';

describe('PrListComponent', () => {
  let component: PrListComponent;
  let fixture: ComponentFixture<PrListComponent>;

  beforeEach(async () => {
    const mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present').and.returnValue(Promise.resolve()) } as any)
    );

    await TestBed.configureTestingModule({
      imports: [PrListComponent],
      providers: [
        provideIonicAngular(),
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PrListComponent);
    component = fixture.componentInstance;
    component.unity = ' Kg ';
    component.prList = [
      new PrModel({ id: 1, prestazione: 100, date: new Date('2026-11-01').getTime(), note: 'Vecchio' }),
    ];
    component.ngOnInit();
    fixture.detectChanges();
  });

  it('should render existing PR items in DOM', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('100 Kg');
    expect(fixture.nativeElement.textContent).toContain('Vecchio');
  });

  it('should add a new record PR, trigger celebration, and emit updated list', () => {
    spyOn(component, 'triggerCelebration');
    const emitted: PrModel[][] = [];
    component.editedPrList.subscribe((list) => emitted.push(list));

    component.addPr();
    component.modalPr.prestazione = 115;
    component.modalData = '2026-12-06';
    component.modalPr.note = 'Nuovo PR!';
    component.savePr();

    expect(component.triggerCelebration).toHaveBeenCalled();
    expect(emitted.length).toBe(1);
    expect(emitted[0].length).toBe(2);
    expect(emitted[0][1].prestazione).toBe(115);
  });

  it('should edit an existing PR in place without duplicating it', () => {
    spyOn(component, 'triggerCelebration');
    component.editPr(component.prList[0]);
    component.modalPr.prestazione = 95;
    component.modalPr.note = 'Corretto';
    component.savePr();

    expect(component.prList.length).toBe(1);
    expect(component.prList[0].prestazione).toBe(95);
    expect(component.prList[0].note).toBe('Corretto');
  });
});
