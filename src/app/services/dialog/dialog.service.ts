import { Injectable, inject } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import {
  AppDialogComponent,
  DialogField,
  DialogTone,
} from 'src/app/components/appDialog/app-dialog.component';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  tone?: DialogTone;
  icon?: string;
  confirmText?: string;
  cancelText?: string;
}

export interface PromptDialogOptions {
  title: string;
  message?: string;
  label?: string;
  placeholder?: string;
  value?: string;
  tone?: DialogTone;
  icon?: string;
  confirmText?: string;
  cancelText?: string;
  required?: boolean;
}

export interface FormDialogOptions {
  title: string;
  message?: string;
  fields: DialogField[];
  tone?: DialogTone;
  icon?: string;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DialogService {
  private readonly modalCtrl = inject(ModalController);

  async confirm(options: ConfirmDialogOptions): Promise<boolean> {
    const modal = await this.modalCtrl.create({
      component: AppDialogComponent,
      cssClass: 'app-glass-dialog',
      backdropDismiss: true,
      componentProps: {
        title: options.title,
        message: options.message,
        tone: options.tone ?? 'primary',
        icon: options.icon ?? '',
        confirmText: options.confirmText ?? 'Conferma',
        cancelText: options.cancelText ?? 'Annulla',
        fields: [],
      },
    });

    await modal.present();
    const { role } = await modal.onWillDismiss();
    return role === 'confirm';
  }

  async prompt(options: PromptDialogOptions): Promise<string | null> {
    const fieldName = 'value';
    const result = await this.form({
      title: options.title,
      message: options.message,
      tone: options.tone ?? 'primary',
      icon: options.icon ?? 'create-outline',
      confirmText: options.confirmText ?? 'Salva',
      cancelText: options.cancelText ?? 'Annulla',
      fields: [
        {
          name: fieldName,
          label: options.label ?? 'Nome',
          type: 'text',
          placeholder: options.placeholder ?? '',
          value: options.value ?? '',
          required: options.required ?? true,
        },
      ],
    });

    if (!result) return null;
    const trimmed = String(result[fieldName] ?? '').trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  async form(
    options: FormDialogOptions
  ): Promise<Record<string, string> | null> {
    const modal = await this.modalCtrl.create({
      component: AppDialogComponent,
      cssClass: 'app-glass-dialog',
      backdropDismiss: true,
      componentProps: {
        title: options.title,
        message: options.message ?? '',
        tone: options.tone ?? 'primary',
        icon: options.icon ?? 'create-outline',
        confirmText: options.confirmText ?? 'Salva',
        cancelText: options.cancelText ?? 'Annulla',
        fields: options.fields,
      },
    });

    await modal.present();
    const { data, role } = await modal.onWillDismiss<Record<string, string>>();
    if (role === 'confirm' && data && typeof data === 'object') {
      return data;
    }
    return null;
  }
}
