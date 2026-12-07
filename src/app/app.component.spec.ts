import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { provideRouter } from '@angular/router';
import { ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { AppComponent } from './app.component';
import { ThemeService } from './services/theme/theme.service';
import { NotificationService } from './services/notification/notification.service';
import { AppUpdateService } from './services/app-update/app-update.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let availableVersionSignal = signal<string | null>(null);
  let mockAppUpdateService: jasmine.SpyObj<AppUpdateService>;

  beforeEach(async () => {
    availableVersionSignal = signal<string | null>(null);
    mockAppUpdateService = jasmine.createSpyObj(
      'AppUpdateService',
      ['init', 'applyUpdate'],
      { availableVersion: availableVersionSignal.asReadonly() }
    );
    mockAppUpdateService.applyUpdate.and.returnValue(Promise.resolve());

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        { provide: Auth, useValue: { onAuthStateChanged: jasmine.createSpy('onAuthStateChanged') } },
        { provide: ToastController, useValue: jasmine.createSpyObj('ToastController', ['create']) },
        { provide: ThemeService, useValue: jasmine.createSpyObj('ThemeService', ['initializeTheme']) },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['registerFCMToken', 'showNotification']) },
        { provide: AppUpdateService, useValue: mockAppUpdateService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  it('should hide top update badge when no update is available', () => {
    expect(fixture.nativeElement.querySelector('.app-update-badge')).toBeNull();
  });

  it('should render non-intrusive top badge when update is available and trigger applyUpdate on click', () => {
    availableVersionSignal.set('2.4.2');
    fixture.detectChanges();

    const badge: HTMLButtonElement | null = fixture.nativeElement.querySelector('.app-update-badge');
    expect(badge).not.toBeNull();
    expect(badge!.textContent).toContain('Nuova versione v2.4.2');
    expect(badge!.textContent).toContain('Aggiorna');

    badge!.click();
    expect(mockAppUpdateService.applyUpdate).toHaveBeenCalledTimes(1);
  });
});
