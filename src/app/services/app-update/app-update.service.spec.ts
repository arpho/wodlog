import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { ToastController } from '@ionic/angular/standalone';
import { Subject } from 'rxjs';
import { AppUpdateService } from './app-update.service';

describe('AppUpdateService', () => {
  let service: AppUpdateService;
  let versionUpdates$: Subject<VersionEvent>;
  let routerEvents$: Subject<any>;
  let mockRouter: { url: string; events: Subject<any> };
  let mockSwUpdate: {
    isEnabled: boolean;
    versionUpdates: Subject<VersionEvent>;
    checkForUpdate: jasmine.Spy;
    activateUpdate: jasmine.Spy;
  };
  let mockToastCtrl: jasmine.SpyObj<ToastController>;
  let mockToast: { present: jasmine.Spy; onDidDismiss: jasmine.Spy };

  beforeEach(() => {
    document.querySelectorAll('ion-modal').forEach((el) => el.remove());
    versionUpdates$ = new Subject<VersionEvent>();
    routerEvents$ = new Subject<any>();
    mockRouter = {
      url: '/home',
      events: routerEvents$,
    };

    mockSwUpdate = {
      isEnabled: true,
      versionUpdates: versionUpdates$,
      checkForUpdate: jasmine.createSpy('checkForUpdate').and.returnValue(Promise.resolve(false)),
      activateUpdate: jasmine.createSpy('activateUpdate').and.returnValue(Promise.resolve(true)),
    };

    mockToast = {
      present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
      onDidDismiss: jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ role: 'cancel' })),
    };

    mockToastCtrl = jasmine.createSpyObj('ToastController', ['create']);
    mockToastCtrl.create.and.returnValue(Promise.resolve(mockToast as any));

    TestBed.configureTestingModule({
      providers: [
        AppUpdateService,
        { provide: SwUpdate, useValue: mockSwUpdate },
        { provide: Router, useValue: mockRouter },
        { provide: ToastController, useValue: mockToastCtrl },
      ],
    });

    service = TestBed.inject(AppUpdateService);
    spyOn<any>(service, 'reloadPage');
  });

  it('should defer toast while on an editing route and show it upon navigating to a safe route', async () => {
    mockRouter.url = '/edit-wod?wodKey=123';
    service.init();

    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new', appData: { version: '2.2.0' } },
    });

    await Promise.resolve();
    expect(service.hasUpdate()).toBeTrue();
    expect(service.availableVersion()).toBe('2.2.0');
    expect(mockToastCtrl.create).not.toHaveBeenCalled();

    // Navigate back to safe route after saving
    mockRouter.url = '/wods-list';
    routerEvents$.next(new NavigationEnd(1, '/wods-list', '/wods-list'));
    await Promise.resolve();

    expect(mockToastCtrl.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        message: 'Nuova versione disponibile (v2.2.0)',
        position: 'top',
        duration: 8000,
        buttons: [
          { text: 'Ricordamelo più tardi', role: 'cancel' },
          { text: 'Aggiorna', role: 'confirm' },
        ],
      })
    );
    expect(mockToast.present).toHaveBeenCalled();
  });

  it('should defer toast while an ion-modal is open', async () => {
    mockRouter.url = '/pr-list';
    const modal = document.createElement('ion-modal');
    modal.className = 'show-modal';
    document.body.appendChild(modal);

    try {
      service.notifyUpdateReady('2.2.0');
      await Promise.resolve();
      expect(service.hasUpdate()).toBeTrue();
      expect(mockToastCtrl.create).not.toHaveBeenCalled();
    } finally {
      modal.remove();
    }
  });

  it('should keep update signal active when dismissed with "Ricordamelo più tardi" and not re-prompt on navigation', async () => {
    mockRouter.url = '/home';
    mockToast.onDidDismiss.and.returnValue(Promise.resolve({ role: 'cancel' }));
    service.init();

    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new', appData: { version: '2.2.0' } },
    });

    await Promise.resolve();
    await Promise.resolve();
    expect(mockToastCtrl.create).toHaveBeenCalledTimes(1);
    expect(service.hasUpdate()).toBeTrue();

    // Subsequent safe navigation should not nag again
    routerEvents$.next(new NavigationEnd(2, '/pr-list', '/pr-list'));
    await Promise.resolve();
    expect(mockToastCtrl.create).toHaveBeenCalledTimes(1);
  });

  it('should activate update and reload page when user confirms', async () => {
    mockRouter.url = '/home';
    mockToast.onDidDismiss.and.returnValue(Promise.resolve({ role: 'confirm' }));
    service.init();

    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new', appData: { version: '2.2.0' } },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockSwUpdate.activateUpdate).toHaveBeenCalled();
    expect((service as any).reloadPage).toHaveBeenCalled();
  });
});
