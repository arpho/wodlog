import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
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
  IonToggle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline, trashOutline } from 'ionicons/icons';
import { CustomSliderComponent } from 'src/app/components/customSlider/custom-slider.component';
import {
  LibraryWodResultModel,
  WodScoreType,
} from 'src/app/models/libraryWod';

@Component({
  selector: 'app-library-result-modal',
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
    IonToggle,
    IonIcon,
    CustomSliderComponent,
  ],
  templateUrl: './library-result-modal.component.html',
  styleUrls: ['./library-result-modal.component.scss'],
})
export class LibraryResultModalComponent implements OnInit {
  private readonly modalCtrl = inject(ModalController);

  @Input() wodTitle = '';
  @Input() scoreType: WodScoreType = 'free';
  @Input() initialResult?: LibraryWodResultModel;

  activeScoreType = signal<WodScoreType>('free');
  dateStr = signal<string>(this.toIsoDate(Date.now()));
  minutes = signal<number | null>(null);
  seconds = signal<number | null>(null);
  weightKg = signal<number | null>(null);
  freeText = signal<string>('');
  scaled = signal<boolean>(false);
  rpe = signal<number>(0);
  note = signal<string>('');
  isEditing = signal<boolean>(false);

  canSave = computed(() => {
    if (!this.dateStr().trim()) return false;
    const type = this.activeScoreType();
    if (type === 'forTime') {
      const m = Number(this.minutes() ?? 0);
      const s = Number(this.seconds() ?? 0);
      if (Number.isNaN(m) || Number.isNaN(s) || m < 0 || s < 0 || s > 59) {
        return false;
      }
      return m * 60 + s > 0;
    }
    if (type === 'weight') {
      const w = Number(this.weightKg());
      return this.weightKg() !== null && !Number.isNaN(w) && w > 0;
    }
    return this.freeText().trim().length > 0;
  });

  constructor() {
    addIcons({ closeCircleOutline, trashOutline });
  }

  ngOnInit(): void {
    const resolvedType = this.initialResult?.scoreType || this.scoreType || 'free';
    this.activeScoreType.set(resolvedType);

    if (this.initialResult) {
      this.isEditing.set(true);
      this.dateStr.set(this.toIsoDate(this.initialResult.date));
      this.scaled.set(Boolean(this.initialResult.scaled));
      this.rpe.set(this.initialResult.rpe || 0);
      this.note.set(this.initialResult.note || '');

      if (resolvedType === 'forTime' && this.initialResult.numericValue !== null) {
        const total = Math.max(0, Math.round(this.initialResult.numericValue));
        this.minutes.set(Math.floor(total / 60));
        this.seconds.set(total % 60);
      } else if (resolvedType === 'weight' && this.initialResult.numericValue !== null) {
        this.weightKg.set(this.initialResult.numericValue);
      } else {
        this.freeText.set(this.initialResult.result || '');
      }
    }
  }

  onMinutesChange(val: any): void {
    const num = val === '' || val === null || val === undefined ? null : Number(val);
    this.minutes.set(num !== null && !Number.isNaN(num) ? num : null);
  }

  onSecondsChange(val: any): void {
    const num = val === '' || val === null || val === undefined ? null : Number(val);
    this.seconds.set(num !== null && !Number.isNaN(num) ? num : null);
  }

  onWeightChange(val: any): void {
    const num = val === '' || val === null || val === undefined ? null : Number(val);
    this.weightKg.set(num !== null && !Number.isNaN(num) ? num : null);
  }

  clearRpe(): void {
    this.rpe.set(0);
  }

  cancel(): void {
    void this.modalCtrl.dismiss(null, 'cancel');
  }

  remove(): void {
    void this.modalCtrl.dismiss({ id: this.initialResult?.id }, 'delete');
  }

  save(): void {
    if (!this.canSave()) return;
    const type = this.activeScoreType();
    let resultText = '';
    let numericValue: number | null = null;

    if (type === 'forTime') {
      numericValue = LibraryWodResultModel.parseTimeToSeconds(
        this.minutes() ?? 0,
        this.seconds() ?? 0
      );
      resultText = LibraryWodResultModel.formatSeconds(numericValue);
    } else if (type === 'weight') {
      numericValue = Number(this.weightKg());
      resultText = `${numericValue} Kg`;
    } else {
      resultText = this.freeText().trim();
      numericValue = null;
    }

    const model = new LibraryWodResultModel({
      id: this.initialResult?.id || '',
      wodKey: this.initialResult?.wodKey || '',
      date: new Date(this.dateStr()).getTime(),
      result: resultText,
      numericValue,
      scoreType: type,
      rpe: this.rpe() > 0 ? this.rpe() : null,
      note: this.note().trim(),
      scaled: this.scaled(),
      syncedPrId: this.initialResult?.syncedPrId ?? null,
    });

    void this.modalCtrl.dismiss(model, 'confirm');
  }

  private toIsoDate(timestamp: number): string {
    const d = new Date(timestamp);
    return Number.isNaN(d.getTime())
      ? new Date().toISOString().split('T')[0]
      : d.toISOString().split('T')[0];
  }
}
