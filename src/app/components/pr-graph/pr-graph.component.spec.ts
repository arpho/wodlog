import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrGraphComponent } from './pr-graph.component';
import { DialogService } from 'src/app/services/dialog/dialog.service';
import { PrModel } from 'src/app/models/Pr';

describe('PrGraphComponent', () => {
  let component: PrGraphComponent;
  let fixture: ComponentFixture<PrGraphComponent>;
  let mockDialogService: jasmine.SpyObj<DialogService>;

  beforeEach(async () => {
    mockDialogService = jasmine.createSpyObj('DialogService', ['form']);

    await TestBed.configureTestingModule({
      imports: [PrGraphComponent],
      providers: [
        { provide: DialogService, useValue: mockDialogService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PrGraphComponent);
    component = fixture.componentInstance;
    component.prList = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update PR via DialogService.form and emit editedPrList', async () => {
    const pr = new PrModel({ id: 1, prestazione: 100, date: new Date('2026-12-01').getTime(), unity: ' Kg ', note: '' });
    component.prList = [pr];
    component.unity = ' Kg ';
    const emitSpy = spyOn(component.editedPrList, 'emit');

    mockDialogService.form.and.returnValue(
      Promise.resolve({ prestazione: '110', data: '2026-12-20', note: 'New PR' })
    );

    await component.editPrDialog(pr, 'Modifica PR');

    expect(pr.prestazione).toBe(110);
    expect(pr.note).toBe('New PR');
    expect(emitSpy).toHaveBeenCalledWith([pr]);
  });
});
