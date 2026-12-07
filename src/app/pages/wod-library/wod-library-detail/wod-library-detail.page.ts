import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ModalController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  addOutline,
  calendarOutline,
  createOutline,
  personOutline,
  shareSocialOutline,
  sparklesOutline,
  trashOutline,
  trophyOutline,
} from 'ionicons/icons';
import { LibraryResultModalComponent } from 'src/app/components/libraryResultModal/library-result-modal.component';
import { LibraryWodFormModalComponent } from 'src/app/components/libraryWodFormModal/library-wod-form-modal.component';
import { ShareWodModalComponent } from 'src/app/components/shareWodModal/share-wod-modal.component';
import { UserMenuComponent } from 'src/app/components/userMenu/user-menu.component';
import {
  LibraryWodModel,
  LibraryWodResultModel,
} from 'src/app/models/libraryWod';
import { triggerPrCelebration } from 'src/app/models/Pr';
import { UserModel } from 'src/app/models/userModel';
import { UsersService } from 'src/app/services/users/users.service';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';

@Component({
  selector: 'app-wod-library-detail',
  templateUrl: './wod-library-detail.page.html',
  styleUrls: ['./wod-library-detail.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    UserMenuComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonBadge,
    IonIcon,
    IonFab,
    IonFabButton,
  ],
})
export class WodLibraryDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly wodLibraryService = inject(WodLibraryService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  loggedUser = signal<UserModel>(new UserModel());
  scope = signal<'canonical' | 'personal'>('personal');
  wodKey = signal<string>('');
  wod = signal<LibraryWodModel | null>(null);
  results = signal<LibraryWodResultModel[]>([]);
  prFallbackResults = signal<LibraryWodResultModel[]>([]);
  loading = signal<boolean>(true);

  readonly rpeItems = Array.from({ length: 10 }, (_, i) => i + 1);

  canEditWod = computed(() => {
    const current = this.wod();
    if (!current) return false;
    return current.isCanonical ? this.loggedUser().isSuperuser() : true;
  });

  mergedResults = computed(() => {
    const libResults = this.results();
    const syncedPrIds = new Set<number>(
      libResults
        .map((r) => r.syncedPrId)
        .filter((id): id is number => id !== null && id !== undefined)
    );

    const extraPrs = this.prFallbackResults().filter(
      (prItem) => !prItem.syncedPrId || !syncedPrIds.has(prItem.syncedPrId)
    );

    return [...libResults, ...extraPrs].sort((a, b) => {
      if (b.date !== a.date) return b.date - a.date;
      return b.id.localeCompare(a.id);
    });
  });

  private unsubWod?: () => void;
  private unsubResults?: () => void;

  constructor() {
    addIcons({
      add,
      addOutline,
      calendarOutline,
      createOutline,
      personOutline,
      shareSocialOutline,
      sparklesOutline,
      trashOutline,
      trophyOutline,
    });

    this.destroyRef.onDestroy(() => {
      this.unsubWod?.();
      this.unsubResults?.();
    });
  }

  async ngOnInit(): Promise<void> {
    const rawScope = this.route.snapshot.paramMap.get('scope');
    const key = this.route.snapshot.paramMap.get('wodKey') || '';

    if ((rawScope !== 'canonical' && rawScope !== 'personal') || !key) {
      void this.router.navigate(['/wod-library']);
      return;
    }

    this.scope.set(rawScope);
    this.wodKey.set(key);

    const user = await this.usersService.getLoggedUser();
    if (!user?.key) {
      this.loading.set(false);
      return;
    }
    this.loggedUser.set(user);

    this.unsubWod = this.wodLibraryService.realtimeFetchWodByKey(
      user.key,
      rawScope,
      key,
      (loaded) => {
        this.wod.set(loaded);
        this.loading.set(false);
        if (loaded && loaded.isSyncableWithPr()) {
          void this.loadMatchingPrHistory(user.key, loaded);
        } else {
          this.prFallbackResults.set([]);
        }
      }
    );

    this.unsubResults = this.wodLibraryService.realtimeFetchWodResults(
      user.key,
      key,
      (list) => {
        this.results.set(list);
      }
    );
  }

  private async loadMatchingPrHistory(
    uid: string,
    wod: LibraryWodModel
  ): Promise<void> {
    try {
      const activity = await this.wodLibraryService.findMatchingPrActivity(
        uid,
        wod.title
      );
      if (!activity || !activity.prList?.length) {
        this.prFallbackResults.set([]);
        return;
      }

      const isTime = activity.unity?.includes('sec');
      const mapped = activity.prList.map((pr, idx) => {
        const num = Number(pr.prestazione);
        const formatted = isTime
          ? LibraryWodResultModel.formatSeconds(num)
          : `${num} Kg`;
        return new LibraryWodResultModel({
          id: `pr-${pr.id || idx}`,
          wodKey: wod.key,
          date: pr.date,
          result: formatted,
          numericValue: Number.isNaN(num) ? null : num,
          scoreType: isTime ? 'forTime' : 'weight',
          note: pr.note || '',
          fromPr: true,
          syncedPrId: pr.id || null,
        });
      });

      this.prFallbackResults.set(mapped);
    } catch (err) {
      console.error('Errore lettura storico PR associato:', err);
    }
  }

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('it-IT', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  getRpeColor(barIndex: number, rpeValue: number): string {
    if (barIndex > rpeValue) return 'inactive';
    const ratio = barIndex / 10;
    if (ratio <= 0.4) return 'success';
    if (ratio <= 0.7) return 'primary';
    if (ratio <= 0.9) return 'warning';
    return 'danger';
  }

  async openShareModal(): Promise<void> {
    const current = this.wod();
    if (!current) return;
    const modal = await this.modalCtrl.create({
      component: ShareWodModalComponent,
      componentProps: { wod: current },
    });
    await modal.present();
  }

  async openEditWodModal(): Promise<void> {
    const current = this.wod();
    const uid = this.loggedUser().key;
    if (!current || !uid || !this.canEditWod()) return;

    const modal = await this.modalCtrl.create({
      component: LibraryWodFormModalComponent,
      componentProps: {
        initialWod: current,
        allowCanonicalToggle: false,
      },
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss<LibraryWodModel>();
    if (role !== 'confirm' || !data) return;

    try {
      if (current.isCanonical) {
        await this.wodLibraryService.updateCanonicalWod(data);
      } else {
        await this.wodLibraryService.updateUserWod(uid, data);
      }
      await this.showToast('WOD aggiornato con successo.', 'success');
    } catch (err) {
      console.error('Errore aggiornamento WOD:', err);
      await this.showToast('Errore durante il salvataggio.', 'danger');
    }
  }

  async confirmDeleteWod(): Promise<void> {
    const current = this.wod();
    const uid = this.loggedUser().key;
    if (!current || !uid || !this.canEditWod()) return;

    const alert = await this.alertCtrl.create({
      header: 'Elimina WOD',
      message: current.isCanonical
        ? `Eliminare il WOD canonico "${current.title}" per tutti gli utenti?`
        : `Eliminare "${current.title}" dalla tua libreria?`,
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Elimina',
          role: 'destructive',
          handler: () => {
            void this.deleteWod(current, uid);
          },
        },
      ],
    });
    await alert.present();
  }

  private async deleteWod(wod: LibraryWodModel, uid: string): Promise<void> {
    try {
      if (wod.isCanonical) {
        await this.wodLibraryService.deleteCanonicalWod(wod.key);
      } else {
        await this.wodLibraryService.deleteUserWod(uid, wod.key);
      }
      await this.showToast('WOD eliminato.', 'success');
      void this.router.navigate(['/wod-library']);
    } catch (err) {
      console.error('Errore eliminazione WOD:', err);
      await this.showToast('Impossibile eliminare il WOD.', 'danger');
    }
  }

  async openResultModal(existingResult?: LibraryWodResultModel): Promise<void> {
    const current = this.wod();
    const uid = this.loggedUser().key;
    if (!current || !uid) return;

    if (existingResult?.fromPr) {
      await this.showToast(
        'Questo risultato proviene da "I miei PR": puoi gestirlo dalla sezione PR.',
        'warning'
      );
      return;
    }

    const modal = await this.modalCtrl.create({
      component: LibraryResultModalComponent,
      componentProps: {
        wodTitle: current.title,
        scoreType: current.scoreType,
        initialResult: existingResult,
      },
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'delete' && data?.id) {
      try {
        await this.wodLibraryService.deleteWodResult(uid, current.key, data.id);
        await this.showToast('Risultato eliminato.', 'success');
      } catch (err) {
        console.error('Errore eliminazione risultato:', err);
        await this.showToast('Errore durante l\'eliminazione.', 'danger');
      }
      return;
    }

    if (role === 'confirm' && data instanceof LibraryWodResultModel) {
      try {
        const savedId = await this.wodLibraryService.saveWodResult(
          uid,
          current.key,
          data
        );
        data.setId(savedId);

        if (
          current.isSyncableWithPr() &&
          data.numericValue !== null &&
          data.syncedPrId === null
        ) {
          await this.askSyncToPr(uid, current, data);
        } else {
          await this.showToast(
            existingResult ? 'Risultato aggiornato.' : 'Risultato salvato!',
            'success'
          );
        }
      } catch (err) {
        console.error('Errore salvataggio risultato:', err);
        await this.showToast('Errore durante il salvataggio.', 'danger');
      }
    }
  }

  private async askSyncToPr(
    uid: string,
    wod: LibraryWodModel,
    result: LibraryWodResultModel
  ): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Aggiorna i tuoi PR?',
      message: `Vuoi salvare il risultato (${result.result}) anche nella sezione "I miei PR" per "${wod.title}"?`,
      buttons: [
        {
          text: 'Solo in libreria',
          role: 'cancel',
          handler: () => {
            void this.showToast('Risultato salvato nella libreria.', 'success');
          },
        },
        {
          text: 'Sì, salva nei PR',
          handler: () => {
            void this.performPrSync(uid, wod, result);
          },
        },
      ],
    });
    await alert.present();
  }

  private async performPrSync(
    uid: string,
    wod: LibraryWodModel,
    result: LibraryWodResultModel
  ): Promise<void> {
    try {
      const outcome = await this.wodLibraryService.syncResultToPr(
        uid,
        wod,
        result
      );
      result.syncedPrId = outcome.prId;
      await this.wodLibraryService.saveWodResult(uid, wod.key, result);
      await this.loadMatchingPrHistory(uid, wod);

      if (outcome.isNewRecord) {
        await triggerPrCelebration(this.toastCtrl);
      } else {
        await this.showToast(
          'Risultato salvato anche nei tuoi PR.',
          'success'
        );
      }
    } catch (err) {
      console.error('Errore sincronizzazione PR:', err);
      await this.showToast(
        'Risultato salvato in libreria, ma errore nella sincronizzazione PR.',
        'warning'
      );
    }
  }

  private async showToast(
    message: string,
    color: 'success' | 'warning' | 'danger'
  ): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2800,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
