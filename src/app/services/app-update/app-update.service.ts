import { Injectable, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { ToastController } from '@ionic/angular/standalone';
import { filter } from 'rxjs';
import packageInfo from '../../../../package.json';

const EDITING_ROUTE_PREFIXES = [
  '/create-wod',
  '/edit-wod',
  '/create-activity',
  '/edit-activity',
  '/profile',
];

@Injectable({
  providedIn: 'root',
})
export class AppUpdateService {
  private readonly swUpdate = inject(SwUpdate, { optional: true });
  private readonly router = inject(Router, { optional: true });
  private readonly toastCtrl = inject(ToastController);

  private readonly _availableVersion = signal<string | null>(null);
  readonly availableVersion = this._availableVersion.asReadonly();
  readonly hasUpdate = computed(() => this._availableVersion() !== null);

  private initialized = false;
  private promptDismissed = false;
  private activeToast: HTMLIonToastElement | null = null;

  init(): void {
    if (this.initialized || !this.swUpdate?.isEnabled) {
      return;
    }
    this.initialized = true;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.swUpdate?.checkForUpdate();
        }
      });
    }

    this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe((evt) => {
        const latestVersion =
          (evt.latestVersion?.appData as { version?: string } | undefined)?.version ||
          packageInfo.version;
        this.notifyUpdateReady(latestVersion);
      });

    this.router?.events
      .pipe(filter((evt): evt is NavigationEnd => evt instanceof NavigationEnd))
      .subscribe((evt) => {
        void this.maybePromptUpdate(evt.urlAfterRedirects);
      });
  }

  notifyUpdateReady(version: string): void {
    const isNewer = this._availableVersion() !== version;
    this._availableVersion.set(version);
    if (isNewer) {
      this.promptDismissed = false;
    }
    void this.maybePromptUpdate(this.router?.url ?? '');
  }

  isEditingContext(url: string = this.router?.url ?? ''): boolean {
    const cleanPath = (url || '').split('?')[0].split('#')[0];
    const isEditingRoute =
      EDITING_ROUTE_PREFIXES.some((prefix) => cleanPath.startsWith(prefix)) ||
      cleanPath.includes('/privilegies');

    if (isEditingRoute) {
      return true;
    }

    if (typeof document !== 'undefined') {
      return document.querySelector('ion-modal.show-modal:not(.overlay-hidden)') !== null;
    }

    return false;
  }

  async maybePromptUpdate(url?: string): Promise<void> {
    const version = this._availableVersion();
    if (!version || this.promptDismissed || this.activeToast) {
      return;
    }

    if (this.isEditingContext(url)) {
      return;
    }

    const toast = await this.toastCtrl.create({
      message: `Nuova versione disponibile (v${version})`,
      position: 'top',
      duration: 8000,
      buttons: [
        {
          text: 'Ricordamelo più tardi',
          role: 'cancel',
        },
        {
          text: 'Aggiorna',
          role: 'confirm',
        },
      ],
    });

    this.activeToast = toast;
    await toast.present();

    const { role } = await toast.onDidDismiss();
    this.activeToast = null;

    if (role === 'confirm') {
      await this.applyUpdate();
    } else {
      this.promptDismissed = true;
    }
  }

  async applyUpdate(): Promise<void> {
    try {
      if (this.swUpdate?.isEnabled) {
        await this.swUpdate.activateUpdate();
      }
    } catch (err) {
      console.error('Errore durante l\'attivazione dell\'aggiornamento:', err);
    } finally {
      this.reloadPage();
    }
  }

  protected reloadPage(): void {
    window.location.reload();
  }
}

