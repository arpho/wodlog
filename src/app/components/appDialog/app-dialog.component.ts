import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon, ModalController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  clipboardOutline,
  createOutline,
  helpCircleOutline,
  saveOutline,
  trashOutline,
  trophyOutline,
} from 'ionicons/icons';

export type DialogTone = 'primary' | 'danger' | 'warning' | 'success';

export interface DialogField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date';
  placeholder?: string;
  value?: string | number;
  required?: boolean;
  half?: boolean;
  min?: number;
  max?: number;
  step?: string;
}

@Component({
  selector: 'app-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IonIcon],
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss'],
})
export class AppDialogComponent implements OnInit {
  private readonly modalCtrl = inject(ModalController);

  @Input() title = '';
  @Input() message = '';
  @Input() tone: DialogTone = 'primary';
  @Input() icon = '';
  @Input() confirmText = 'Conferma';
  @Input() cancelText = 'Annulla';
  @Input() fields: DialogField[] = [];

  values = signal<Record<string, string>>({});

  resolvedIcon = computed(() => {
    if (this.icon) return this.icon;
    switch (this.tone) {
      case 'danger':
        return 'trash-outline';
      case 'warning':
        return 'alert-circle-outline';
      case 'success':
        return 'checkmark-circle-outline';
      default:
        return this.fields.length > 0 ? 'create-outline' : 'help-circle-outline';
    }
  });

  canConfirm = computed(() => {
    const current = this.values();
    for (const field of this.fields) {
      if (field.required) {
        const val = String(current[field.name] ?? '').trim();
        if (!val) return false;
      }
    }
    return true;
  });

  constructor() {
    addIcons({
      addCircleOutline,
      alertCircleOutline,
      checkmarkCircleOutline,
      clipboardOutline,
      createOutline,
      helpCircleOutline,
      saveOutline,
      trashOutline,
      trophyOutline,
    });
  }

  ngOnInit(): void {
    const initial: Record<string, string> = {};
    for (const field of this.fields) {
      initial[field.name] =
        field.value !== undefined && field.value !== null
          ? String(field.value)
          : '';
    }
    this.values.set(initial);
  }

  onFieldInput(name: string, event: Event): void {
    const target = event.target as HTMLInputElement | null;
    const nextValue = target?.value ?? '';
    this.values.update((prev) => ({ ...prev, [name]: nextValue }));
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.canConfirm()) {
      event.preventDefault();
      this.confirm();
    }
  }

  cancel(): void {
    void this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm(): void {
    if (!this.canConfirm()) return;
    const payload = this.fields.length > 0 ? { ...this.values() } : true;
    void this.modalCtrl.dismiss(payload, 'confirm');
  }
}
