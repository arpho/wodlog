import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonSearchbar,
  IonTitle,
  IonToolbar,
  ModalController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  bookOutline,
  personOutline,
  shareSocialOutline,
  sparklesOutline,
} from 'ionicons/icons';
import { LibraryWodFormModalComponent } from 'src/app/components/libraryWodFormModal/library-wod-form-modal.component';
import { ShareWodModalComponent } from 'src/app/components/shareWodModal/share-wod-modal.component';
import { UserMenuComponent } from 'src/app/components/userMenu/user-menu.component';
import { LibraryWodModel } from 'src/app/models/libraryWod';
import { UserModel } from 'src/app/models/userModel';
import { UsersService } from 'src/app/services/users/users.service';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';

export type LibraryFilterType =
  | 'all'
  | 'personal'
  | 'shared'
  | 'hero'
  | 'girl'
  | 'benchmark';

@Component({
  selector: 'app-wod-library-list',
  templateUrl: './wod-library-list.page.html',
  styleUrls: ['./wod-library-list.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    UserMenuComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonSearchbar,
    IonChip,
    IonBadge,
    IonIcon,
    IonFab,
    IonFabButton,
  ],
})
export class WodLibraryListPage implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly wodLibraryService = inject(WodLibraryService);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  loggedUser = signal<UserModel>(new UserModel());
  canonicalWods = signal<LibraryWodModel[]>([]);
  userWods = signal<LibraryWodModel[]>([]);
  loadingCanonical = signal<boolean>(true);
  loadingUser = signal<boolean>(true);
  searchText = signal<string>('');
  activeFilter = signal<LibraryFilterType>('all');

  isLoading = computed(
    () => this.loadingCanonical() && this.loadingUser()
  );

  allWods = computed(() => [...this.userWods(), ...this.canonicalWods()]);

  filteredWods = computed(() => {
    const filter = this.activeFilter();
    const query = this.searchText().trim().toLowerCase();

    let list = this.allWods();

    switch (filter) {
      case 'personal':
        list = list.filter((w) => !w.isCanonical && !w.sharedBy);
        break;
      case 'shared':
        list = list.filter((w) => Boolean(w.sharedBy));
        break;
      case 'hero':
        list = list.filter((w) => w.hero);
        break;
      case 'girl':
        list = list.filter((w) => w.girl);
        break;
      case 'benchmark':
        list = list.filter((w) => w.benchmark);
        break;
      default:
        break;
    }

    if (query) {
      list = list.filter((w) => {
        const inTitle = w.title.toLowerCase().includes(query);
        const inNote = w.note.toLowerCase().includes(query);
        const inWod = w.wod.some((line) => line.toLowerCase().includes(query));
        const inForce = w.force.some((line) =>
          line.toLowerCase().includes(query)
        );
        const inSharedBy =
          w.sharedBy?.name.toLowerCase().includes(query) ||
          w.sharedBy?.email.toLowerCase().includes(query);
        return inTitle || inNote || inWod || inForce || Boolean(inSharedBy);
      });
    }

    return list;
  });

  private unsubCanonical?: () => void;
  private unsubUser?: () => void;

  constructor() {
    addIcons({
      add,
      bookOutline,
      personOutline,
      shareSocialOutline,
      sparklesOutline,
    });

    this.destroyRef.onDestroy(() => {
      this.unsubCanonical?.();
      this.unsubUser?.();
    });
  }

  async ngOnInit(): Promise<void> {
    const user = await this.usersService.getLoggedUser();
    if (user) {
      this.loggedUser.set(user);
    }

    this.unsubCanonical = this.wodLibraryService.realtimeFetchCanonicalWods(
      (wods) => {
        this.canonicalWods.set(wods);
        this.loadingCanonical.set(false);
      }
    );

    if (user?.key) {
      this.unsubUser = this.wodLibraryService.realtimeFetchUserLibrary(
        user.key,
        (wods) => {
          this.userWods.set(wods);
          this.loadingUser.set(false);
        }
      );
    } else {
      this.loadingUser.set(false);
    }
  }

  onSearchInput(event: any): void {
    this.searchText.set(String(event?.detail?.value ?? ''));
  }

  setFilter(filter: LibraryFilterType): void {
    this.activeFilter.set(filter);
  }

  openDetail(wod: LibraryWodModel): void {
    void this.router.navigate(['/wod-library', wod.getScope(), wod.key]);
  }

  getScoreLabel(wod: LibraryWodModel): string {
    if (wod.scoreType === 'forTime') return 'For Time';
    if (wod.scoreType === 'weight') return 'Kg';
    return '';
  }

  async openCreateModal(): Promise<void> {
    const user = this.loggedUser();
    if (!user.key) return;

    const modal = await this.modalCtrl.create({
      component: LibraryWodFormModalComponent,
      componentProps: {
        allowCanonicalToggle: user.isSuperuser(),
      },
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss<LibraryWodModel>();
    if (role !== 'confirm' || !data) return;

    try {
      if (data.isCanonical && user.isSuperuser()) {
        await this.wodLibraryService.createCanonicalWod(data);
        await this.showToast(
          `WOD canonico "${data.title}" creato per tutti gli utenti.`,
          'success'
        );
      } else {
        await this.wodLibraryService.createUserWod(user.key, data);
        await this.showToast(
          `WOD "${data.title}" aggiunto alla tua libreria.`,
          'success'
        );
      }
    } catch (err) {
      console.error('Errore creazione WOD libreria:', err);
      await this.showToast('Errore durante il salvataggio del WOD.', 'danger');
    }
  }

  async openShareModal(event: Event, wod: LibraryWodModel): Promise<void> {
    event.stopPropagation();
    const modal = await this.modalCtrl.create({
      component: ShareWodModalComponent,
      componentProps: { wod },
    });
    await modal.present();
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
