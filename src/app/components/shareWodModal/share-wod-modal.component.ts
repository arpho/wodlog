import {
  ChangeDetectionStrategy,
  Component,
  Input,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  checkmarkCircleOutline,
  closeCircle,
  mailOutline,
  shareSocialOutline,
  warningOutline,
} from 'ionicons/icons';
import { LibraryWodModel, ShareWodResponse } from 'src/app/models/libraryWod';
import { WodLibraryService } from 'src/app/services/wod-library/wod-library.service';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-share-wod-modal',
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
    IonChip,
    IonIcon,
    IonSpinner,
  ],
  templateUrl: './share-wod-modal.component.html',
  styleUrls: ['./share-wod-modal.component.scss'],
})
export class ShareWodModalComponent {
  private readonly modalCtrl = inject(ModalController);
  private readonly wodLibraryService = inject(WodLibraryService);

  @Input({ required: true }) wod!: LibraryWodModel;

  emailInput = signal<string>('');
  emails = signal<string[]>([]);
  validationError = signal<string>('');
  submitError = signal<string>('');
  isSharing = signal<boolean>(false);
  outcome = signal<ShareWodResponse | null>(null);

  canShare = computed(() => {
    if (this.isSharing()) return false;
    return this.emails().length > 0 || this.emailInput().trim().length > 0;
  });

  constructor() {
    addIcons({
      addOutline,
      checkmarkCircleOutline,
      closeCircle,
      mailOutline,
      shareSocialOutline,
      warningOutline,
    });
  }

  onInputChanged(value: string): void {
    this.emailInput.set(value);
    if (this.validationError()) {
      this.validationError.set('');
    }
    if (/[,\s;\n]/.test(value)) {
      this.addFromInput();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      event.preventDefault();
      this.addFromInput();
    }
  }

  addFromInput(): boolean {
    const raw = this.emailInput().trim();
    if (!raw) return true;

    const tokens = raw
      .split(/[\s,;]+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    const invalid: string[] = [];
    const current = [...this.emails()];

    for (const token of tokens) {
      if (!EMAIL_REGEX.test(token)) {
        invalid.push(token);
      } else if (!current.includes(token)) {
        current.push(token);
      }
    }

    this.emails.set(current);

    if (invalid.length > 0) {
      this.emailInput.set(invalid.join(', '));
      this.validationError.set(
        invalid.length === 1
          ? `Indirizzo email non valido: ${invalid[0]}`
          : `Indirizzi email non validi: ${invalid.join(', ')}`
      );
      return false;
    }

    this.emailInput.set('');
    this.validationError.set('');
    return true;
  }

  removeEmail(email: string): void {
    this.emails.update((list) => list.filter((e) => e !== email));
  }

  cancel(): void {
    void this.modalCtrl.dismiss(this.outcome(), this.outcome() ? 'shared' : 'cancel');
  }

  async share(): Promise<void> {
    this.submitError.set('');
    if (!this.addFromInput()) {
      return;
    }
    const recipients = this.emails();
    if (recipients.length === 0) {
      this.validationError.set('Inserisci almeno un indirizzo email.');
      return;
    }

    this.isSharing.set(true);
    try {
      const response = await this.wodLibraryService.shareWodByEmails(
        this.wod,
        recipients
      );
      this.outcome.set(response);
      if (response.notFoundEmails.length === 0 && !response.skippedSelf) {
        this.emails.set([]);
      } else {
        this.emails.set([...response.notFoundEmails]);
      }
    } catch (err: any) {
      this.submitError.set(
        err?.message || 'Errore durante la condivisione del WOD. Riprova.'
      );
    } finally {
      this.isSharing.set(false);
    }
  }
}
