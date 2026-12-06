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
  ActionSheetController,
  AlertController,
  IonBadge,
  IonBreadcrumb,
  IonBreadcrumbs,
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
  ellipsisHorizontal,
  eyeOutline,
  fitnessOutline,
  trashOutline,
} from 'ionicons/icons';
import { UserMenuComponent } from 'src/app/components/userMenu/user-menu.component';
import { TrainingSessionModalComponent } from 'src/app/components/trainingSessionModal/training-session-modal.component';
import { TrainingSessionModel, TrainingSkillModel } from 'src/app/models/training';
import { TrainingService } from 'src/app/services/training/training.service';
import { UsersService } from 'src/app/services/users/users.service';

@Component({
  selector: 'app-trainings-list',
  templateUrl: './trainings-list.page.html',
  styleUrls: ['./trainings-list.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    UserMenuComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonBreadcrumbs,
    IonBreadcrumb,
    IonSearchbar,
    IonIcon,
    IonBadge,
    IonFab,
    IonFabButton,
  ],
})
export class TrainingsListPage implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly trainingService = inject(TrainingService);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);
  private readonly actionSheetCtrl = inject(ActionSheetController);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  userKey = signal<string>('');
  skills = signal<TrainingSkillModel[]>([]);
  loading = signal<boolean>(true);
  searchText = signal<string>('');

  filteredSkills = computed(() => {
    const query = this.searchText().trim().toLowerCase();
    const list = query
      ? this.skills().filter((skill) =>
          skill.name.toLowerCase().includes(query)
        )
      : [...this.skills()];

    return list.sort((a, b) => {
      const lastA = a.getLastSession()?.date ?? 0;
      const lastB = b.getLastSession()?.date ?? 0;
      if (lastB !== lastA) return lastB - lastA;
      if (b.createdAt !== a.createdAt) return b.createdAt - a.createdAt;
      return a.name.localeCompare(b.name);
    });
  });

  private unsubscribe?: () => void;

  constructor() {
    addIcons({
      add,
      addOutline,
      calendarOutline,
      createOutline,
      ellipsisHorizontal,
      eyeOutline,
      fitnessOutline,
      trashOutline,
    });

    this.destroyRef.onDestroy(() => {
      this.unsubscribe?.();
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.usersService.getLoggedUser();
      this.userKey.set(user.key);
      this.unsubscribe = this.trainingService.realtimeFetchAllSkills(
        user.key,
        (skills) => {
          this.skills.set(skills);
          this.loading.set(false);
        }
      );
    } catch (err) {
      console.error('Errore nel caricamento degli allenamenti:', err);
      this.loading.set(false);
    }
  }

  onSearchInput(event: any): void {
    this.searchText.set(event?.detail?.value || '');
  }

  openSkillDetail(skill: TrainingSkillModel): void {
    void this.router.navigate(['/trainings', skill.key]);
  }

  async createSkill(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Nuovo allenamento / skill',
      message: 'Inserisci il nome dell\'attività da tracciare (es. Corsa, Double Unders, Nuoto).',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Es. Corsa',
        },
      ],
      buttons: [
        {
          text: 'Annulla',
          role: 'cancel',
        },
        {
          text: 'Crea',
          role: 'confirm',
        },
      ],
    });

    await alert.present();
    const { data, role } = await alert.onDidDismiss();
    const name = data?.values?.name?.trim();
    if (role === 'confirm' && name && this.userKey()) {
      try {
        await this.trainingService.createSkill(this.userKey(), name);
        await this.showToast(`"${name}" aggiunto agli allenamenti`, 'success');
      } catch (err) {
        console.error('Errore creazione skill:', err);
        await this.showToast('Impossibile creare l\'allenamento', 'danger');
      }
    }
  }

  async quickAddSession(event: Event, skill: TrainingSkillModel): Promise<void> {
    event.stopPropagation();
    const modal = await this.modalCtrl.create({
      component: TrainingSessionModalComponent,
      componentProps: {
        skillName: skill.name,
      },
    });
    await modal.present();
    const { data, role } = await modal.onDidDismiss();
    if (role === 'confirm' && data instanceof TrainingSessionModel && this.userKey()) {
      try {
        await this.trainingService.saveSession(this.userKey(), skill.key, data);
        await this.showToast(`Sessione aggiunta a "${skill.name}"`, 'success');
      } catch (err) {
        console.error('Errore salvataggio sessione:', err);
        await this.showToast('Impossibile salvare la sessione', 'danger');
      }
    }
  }

  async openActions(event: Event, skill: TrainingSkillModel): Promise<void> {
    event.stopPropagation();
    const sheet = await this.actionSheetCtrl.create({
      header: skill.name,
      buttons: [
        {
          text: 'Nuova sessione',
          icon: 'add-outline',
          handler: () => {
            void this.quickAddSession(event, skill);
          },
        },
        {
          text: 'Apri storico',
          icon: 'eye-outline',
          handler: () => {
            this.openSkillDetail(skill);
          },
        },
        {
          text: 'Rinomina',
          icon: 'create-outline',
          handler: () => {
            void this.renameSkill(skill);
          },
        },
        {
          text: 'Elimina',
          role: 'destructive',
          icon: 'trash-outline',
          handler: () => {
            void this.confirmDeleteSkill(skill);
          },
        },
        {
          text: 'Annulla',
          role: 'cancel',
        },
      ],
    });
    await sheet.present();
  }

  private async renameSkill(skill: TrainingSkillModel): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Rinomina allenamento',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: skill.name,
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
    if (role === 'confirm' && newName && newName !== skill.name && this.userKey()) {
      try {
        await this.trainingService.renameSkill(this.userKey(), skill.key, newName);
        await this.showToast('Allenamento rinominato', 'success');
      } catch (err) {
        console.error('Errore rinomina skill:', err);
        await this.showToast('Impossibile rinominare l\'allenamento', 'danger');
      }
    }
  }

  private async confirmDeleteSkill(skill: TrainingSkillModel): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Elimina allenamento',
      message: `Sei sicuro di voler eliminare "${skill.name}" e tutte le sue ${skill.sessions.length} sessioni registrate?`,
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        { text: 'Elimina', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role === 'destructive' && this.userKey()) {
      try {
        await this.trainingService.deleteSkill(this.userKey(), skill.key);
        await this.showToast(`"${skill.name}" eliminato`, 'success');
      } catch (err) {
        console.error('Errore eliminazione skill:', err);
        await this.showToast('Impossibile eliminare l\'allenamento', 'danger');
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

