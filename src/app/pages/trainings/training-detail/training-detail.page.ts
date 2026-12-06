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
  IonSearchbar,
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
  documentTextOutline,
  trashOutline,
} from 'ionicons/icons';
import { UserMenuComponent } from 'src/app/components/userMenu/user-menu.component';
import { TrainingSessionModalComponent } from 'src/app/components/trainingSessionModal/training-session-modal.component';
import { TrainingSessionModel, TrainingSkillModel } from 'src/app/models/training';
import { TrainingService } from 'src/app/services/training/training.service';
import { UsersService } from 'src/app/services/users/users.service';

@Component({
  selector: 'app-training-detail',
  templateUrl: './training-detail.page.html',
  styleUrls: ['./training-detail.page.scss'],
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
    IonSearchbar,
    IonIcon,
    IonBadge,
    IonFab,
    IonFabButton,
  ],
})
export class TrainingDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly trainingService = inject(TrainingService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  userKey = signal<string>('');
  skillKey = signal<string>('');
  skill = signal<TrainingSkillModel | null>(null);
  loading = signal<boolean>(true);
  searchText = signal<string>('');

  readonly rpeItems = Array.from({ length: 10 }, (_, i) => i + 1);

  filteredSessions = computed(() => {
    const current = this.skill();
    if (!current) return [];
    const query = this.searchText().trim().toLowerCase();
    const sorted = [...current.sessions].sort((a, b) => {
      if (b.date !== a.date) return b.date - a.date;
      return b.id.localeCompare(a.id);
    });
    if (!query) return sorted;
    return sorted.filter(
      (s) =>
        s.notes.toLowerCase().includes(query) ||
        s.getDate().toLowerCase().includes(query)
    );
  });

  private unsubscribe?: () => void;

  constructor() {
    addIcons({
      add,
      addOutline,
      calendarOutline,
      createOutline,
      documentTextOutline,
      trashOutline,
    });

    this.destroyRef.onDestroy(() => {
      this.unsubscribe?.();
    });
  }

  async ngOnInit(): Promise<void> {
    const key = this.route.snapshot.paramMap.get('skillKey') || '';
    if (!key) {
      void this.router.navigate(['/trainings']);
      return;
    }
    this.skillKey.set(key);

    try {
      const user = await this.usersService.getLoggedUser();
      this.userKey.set(user.key);
      this.unsubscribe = this.trainingService.realtimeFetchSkillByKey(
        user.key,
        key,
        (skill) => {
          this.skill.set(skill);
          this.loading.set(false);
        }
      );
    } catch (err) {
      console.error('Errore nel caricamento del dettaglio allenamento:', err);
      this.loading.set(false);
    }
  }

  onSearchInput(event: any): void {
    this.searchText.set(event?.detail?.value || '');
  }

  formatSessionDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('it-IT', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  getRpeColor(barIndex: number, rating: number): string {
    if (barIndex > rating) return 'medium';
    const ratio = barIndex / 10;
    if (ratio <= 0.4) return 'success';
    if (ratio <= 0.7) return 'primary';
    if (ratio <= 0.9) return 'warning';
    return 'danger';
  }

  async openSessionModal(session?: TrainingSessionModel): Promise<void> {
    const current = this.skill();
    if (!current) return;

    const modal = await this.modalCtrl.create({
      component: TrainingSessionModalComponent,
      componentProps: {
        skillName: current.name,
        initialSession: session,
      },
    });
    await modal.present();

    const { data, role } = await modal.onDidDismiss();
    if (role === 'confirm' && data instanceof TrainingSessionModel && this.userKey()) {
      try {
        await this.trainingService.saveSession(this.userKey(), current.key, data);
        await this.showToast(
          session ? 'Sessione aggiornata' : 'Sessione registrata',
          'success'
        );
      } catch (err) {
        console.error('Errore salvataggio sessione:', err);
        await this.showToast('Impossibile salvare la sessione', 'danger');
      }
    } else if (role === 'delete' && data?.id && this.userKey()) {
      await this.confirmDeleteSession(data.id);
    }
  }

  async renameSkill(): Promise<void> {
    const current = this.skill();
    if (!current) return;

    const alert = await this.alertCtrl.create({
      header: 'Rinomina allenamento',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: current.name,
          placeholder: 'Nome allenamento',
        },
      ],
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        { text: 'Salva', role: 'confirm' },
      ],
    });
    await alert.present();

    const { data, role } = await alert.onDidDismiss();
    const newName = data?.values?.name?.trim();
    if (role === 'confirm' && newName && newName !== current.name && this.userKey()) {
      try {
        await this.trainingService.renameSkill(this.userKey(), current.key, newName);
        await this.showToast('Nome aggiornato', 'success');
      } catch (err) {
        console.error('Errore rinomina skill:', err);
        await this.showToast('Impossibile rinominare l\'allenamento', 'danger');
      }
    }
  }

  private async confirmDeleteSession(sessionId: string): Promise<void> {
    const current = this.skill();
    if (!current) return;

    const alert = await this.alertCtrl.create({
      header: 'Elimina sessione',
      message: 'Vuoi eliminare definitivamente questa sessione?',
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        { text: 'Elimina', role: 'destructive' },
      ],
    });
    await alert.present();

    const { role } = await alert.onDidDismiss();
    if (role === 'destructive' && this.userKey()) {
      try {
        await this.trainingService.deleteSession(this.userKey(), current.key, sessionId);
        await this.showToast('Sessione eliminata', 'success');
      } catch (err) {
        console.error('Errore eliminazione sessione:', err);
        await this.showToast('Impossibile eliminare la sessione', 'danger');
      }
    }
  }

  private async showToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}

