import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  ModalController,
  ToastController,
} from '@ionic/angular/standalone';
import { WodFormComponent } from 'src/app/components/wodForm/wodForm/wod-form/wod-form.component';
import { LibraryWodModel, WodScoreType } from 'src/app/models/libraryWod';
import { WodModel } from 'src/app/models/wod';

@Component({
  selector: 'app-library-wod-form-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    WodFormComponent,
  ],
  templateUrl: './library-wod-form-modal.component.html',
  styleUrls: ['./library-wod-form-modal.component.scss'],
})
export class LibraryWodFormModalComponent implements OnInit {
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);

  @Input() initialWod?: LibraryWodModel;
  @Input() allowCanonicalToggle = false;

  isEditing = signal(false);
  formWod = signal<WodModel>(new WodModel());
  initialScoreType = signal<WodScoreType>('free');
  initialIsCanonical = signal<boolean>(false);

  ngOnInit(): void {
    if (this.initialWod) {
      this.isEditing.set(true);
      this.formWod.set(
        new WodModel({
          key: this.initialWod.key,
          title: this.initialWod.title,
          note: this.initialWod.note,
          force: [...(this.initialWod.force || [])],
          wod: [...(this.initialWod.wod || [])],
          hero: this.initialWod.hero,
          girl: this.initialWod.girl,
          benchmark: this.initialWod.benchmark,
        })
      );
      this.initialScoreType.set(this.initialWod.scoreType || 'free');
      this.initialIsCanonical.set(Boolean(this.initialWod.isCanonical));
    }
  }

  cancel(): void {
    void this.modalCtrl.dismiss(null, 'cancel');
  }

  async onSubmitLibraryWod(submitted: LibraryWodModel): Promise<void> {
    if (!submitted.title.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Inserisci un nome per il WOD.',
        duration: 2500,
        color: 'warning',
        position: 'bottom',
      });
      await toast.present();
      return;
    }

    if (this.initialWod) {
      submitted.key = this.initialWod.key;
      submitted.createdAt = this.initialWod.createdAt;
      submitted.sharedBy = this.initialWod.sharedBy;
      submitted.sourceBoxWodKey = this.initialWod.sourceBoxWodKey;
      submitted.isCanonical = this.initialWod.isCanonical;
    }

    await this.modalCtrl.dismiss(submitted, 'confirm');
  }
}
