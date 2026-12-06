import { ChangeDetectionStrategy, Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline, trashOutline } from 'ionicons/icons';
import { CustomSliderComponent } from '../customSlider/custom-slider.component';
import { TrainingSessionModel } from 'src/app/models/training';

@Component({
  selector: 'app-training-session-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonIcon,
    CustomSliderComponent,
  ],
  templateUrl: './training-session-modal.component.html',
  styleUrls: ['./training-session-modal.component.scss'],
})
export class TrainingSessionModalComponent implements OnInit {
  private readonly modalCtrl = inject(ModalController);

  @Input() skillName = '';
  @Input() initialSession?: TrainingSessionModel;

  dateStr = signal<string>(this.toIsoDate(Date.now()));
  notes = signal<string>('');
  rpe = signal<number>(0);
  isEditing = signal<boolean>(false);

  canSave = computed(
    () => this.dateStr().trim().length > 0 && this.notes().trim().length > 0
  );

  constructor() {
    addIcons({ closeCircleOutline, trashOutline });
  }

  ngOnInit(): void {
    if (this.initialSession) {
      this.isEditing.set(true);
      this.dateStr.set(this.toIsoDate(this.initialSession.date));
      this.notes.set(this.initialSession.notes || '');
      this.rpe.set(this.initialSession.rpe || 0);
    }
  }

  clearRpe(): void {
    this.rpe.set(0);
  }

  cancel(): void {
    void this.modalCtrl.dismiss(null, 'cancel');
  }

  remove(): void {
    void this.modalCtrl.dismiss({ id: this.initialSession?.id }, 'delete');
  }

  save(): void {
    if (!this.canSave()) return;
    const session = new TrainingSessionModel({
      id: this.initialSession?.id || '',
      date: new Date(this.dateStr()).getTime(),
      notes: this.notes().trim(),
      rpe: this.rpe() > 0 ? this.rpe() : null,
    });
    void this.modalCtrl.dismiss(session, 'confirm');
  }

  private toIsoDate(timestamp: number): string {
    const d = new Date(timestamp);
    return Number.isNaN(d.getTime())
      ? new Date().toISOString().split('T')[0]
      : d.toISOString().split('T')[0];
  }
}

