import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { ShareWodModalComponent } from './share-wod-modal.component';
import { LibraryWodModel } from 'src/app/models/libraryWod';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';

describe('ShareWodModalComponent', () => {
  let component: ShareWodModalComponent;
  let fixture: ComponentFixture<ShareWodModalComponent>;
  let mockModalCtrl: jasmine.SpyObj<ModalController>;
  let mockLibraryService: jasmine.SpyObj<WodLibraryService>;

  const sampleWod = new LibraryWodModel({
    title: 'My Custom Metcon',
    wod: ['5 RFT', '10 Burpees', '20 Wall Balls'],
  }).setKey('w-custom');

  beforeEach(async () => {
    mockModalCtrl = jasmine.createSpyObj('ModalController', ['dismiss']);
    mockModalCtrl.dismiss.and.returnValue(Promise.resolve(true));

    mockLibraryService = jasmine.createSpyObj('WodLibraryService', ['shareWodByEmails']);
    mockLibraryService.shareWodByEmails.and.returnValue(
      Promise.resolve({
        sharedEmails: ['mario@box.it'],
        notFoundEmails: ['ghost@box.it'],
        skippedSelf: false,
      })
    );

    await TestBed.configureTestingModule({
      imports: [ShareWodModalComponent],
      providers: [
        provideIonicAngular(),
        { provide: ModalController, useValue: mockModalCtrl },
        { provide: WodLibraryService, useValue: mockLibraryService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShareWodModalComponent);
    component = fixture.componentInstance;
    component.wod = sampleWod;
    fixture.detectChanges();
  });

  it('should validate email addresses, add chips, and remove chips without combobox', () => {
    component.emailInput.set('not-an-email');
    expect(component.addFromInput()).toBeFalse();
    expect(component.validationError()).toContain('not-an-email');
    expect(component.emails()).toEqual([]);

    component.emailInput.set('Mario@Box.it, anna@box.it');
    expect(component.addFromInput()).toBeTrue();
    expect(component.emails()).toEqual(['mario@box.it', 'anna@box.it']);
    expect(component.validationError()).toBe('');

    component.removeEmail('anna@box.it');
    expect(component.emails()).toEqual(['mario@box.it']);
  });

  it('should call shareWodByEmails and display shared and notFound summary', async () => {
    component.emails.set(['mario@box.it', 'ghost@box.it']);
    await component.share();
    fixture.detectChanges();

    expect(mockLibraryService.shareWodByEmails).toHaveBeenCalledWith(sampleWod, [
      'mario@box.it',
      'ghost@box.it',
    ]);
    expect(component.outcome()?.sharedEmails).toEqual(['mario@box.it']);
    expect(component.outcome()?.notFoundEmails).toEqual(['ghost@box.it']);
    expect(fixture.nativeElement.textContent).toContain('mario@box.it');
    expect(fixture.nativeElement.textContent).toContain('ghost@box.it');
  });
});
