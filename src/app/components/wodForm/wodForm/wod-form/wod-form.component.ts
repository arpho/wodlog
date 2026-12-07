import {
  IonToggle,
  IonReorderGroup,
  IonReorder,
  IonLabel,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  signal,
  SimpleChanges,
} from '@angular/core';
import { WodModel } from 'src/app/models/wod';
import { LibraryWodModel, WodScoreType } from 'src/app/models/libraryWod';
import {
  DatetimeChangeEventDetail,
  IonDatetime,
  IonInput,
  IonButton,
  IonIcon,
  IonGrid,
  IonRow,
  IonCol,
  IonList,
  ModalController,
  IonItem, IonFabButton,
  LoadingController,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import {
  InputChangeEventDetail,
  IonDatetimeCustomEvent,
  IonInputCustomEvent,
  IonToggleCustomEvent,
  ToggleChangeEventDetail,
} from '@ionic/core';
import { addIcons } from 'ionicons';
import { saveOutline, add, checkmarkOutline, camera, sparkles } from 'ionicons/icons';
import { CommonModule } from '@angular/common';
import { ExerciseModalComponent } from '../../../../components/exerciseModal/exercise-modal/exercise-modal.component';
import { inject } from '@angular/core';
import { Functions, httpsCallable } from '@angular/fire/functions';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-wod-form',
  templateUrl: './wod-form.component.html',
  styleUrls: ['./wod-form.component.scss'],
  standalone: true,
  imports: [
    IonToggle,
    IonFabButton,
    IonItem,
    IonList,
    IonCol,
    IonRow,
    IonGrid,
    IonIcon,
    IonButton,
    IonInput,
    CommonModule,
    IonDatetime,
    IonReorderGroup,
    IonReorder,
    IonLabel,
    IonSelect,
    IonSelectOption
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WodFormComponent implements OnInit, OnChanges {
  test = false;

  handleReorderForce(ev: any) {
    const currentForce = [...this.force()];
    const draggedItem = currentForce.splice(ev.detail.from, 1)[0];
    currentForce.splice(ev.detail.to, 0, draggedItem);
    this.force.set(currentForce);
    ev.detail.complete();
  }

  handleReorderWod(ev: any) {
    const currentWod = [...this.wod()];
    const draggedItem = currentWod.splice(ev.detail.from, 1)[0];
    currentWod.splice(ev.detail.to, 0, draggedItem);
    this.wod.set(currentWod);
    ev.detail.complete();
  }

  updateHero(event: any) {
    console.log("hero", event.detail.checked);
    this.hero.set(event.detail.checked)
  }
  updateGirl(event: any) {
    console.log("girl", event.detail.checked);
    this.girl.set(event.detail.checked)
  }


  updateBenchmark(event: any) {
    console.log("benchmark", event.detail.checked);
    this.benchmark.set(event.detail.checked)
  }
  async addActivity() {
    console.log("adding activity")
    const modal = await this.modalCtrl.create({
      component: ExerciseModalComponent,
      componentProps: {
        title: 'Aggiungi attività',
        exerciseName: '',
        isEditing: false
      }
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'save' && data) {
      const wodSet = this.wod() || [];
      wodSet.push(data);
      this.wod.set([...wodSet]);
      console.log("updated wodset", this.wod());
    }
  }
  async addForce() {
    console.log("adding force")
    const modal = await this.modalCtrl.create({
      component: ExerciseModalComponent,
      componentProps: {
        title: 'Aggiungi forza',
        exerciseName: '',
        isEditing: false
      }
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'save' && data) {
      const forceSet = this.force() || [];
      forceSet.push(data);
      this.force.set([...forceSet]);
      console.log("updated forceset", this.force());
    }
  }
  index: any;
  private functions = inject(Functions);
  
  constructor(
    private modalCtrl: ModalController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    addIcons({ add, checkmarkOutline, saveOutline, camera, sparkles });
  }

  async scanForce() {
    let loading: any;
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt
      });

      if (image.base64String) {
        loading = await this.loadingCtrl.create({
          message: 'Elaborazione immagine...',
          spinner: 'crescent',
          translucent: true
        });
        await loading.present();

        // 1. Invio a Genkit
        loading.message = 'Analisi della lavagna con Genkit AI...';
        const analyzeFunction = httpsCallable(this.functions, 'analyzeForceImage');
        console.log("Analisi Forza in corso...");
        const result = await analyzeFunction({
          imageBufferBase64: image.base64String,
          mimeType: `image/${image.format}`
        });

        // 2. Elaborazione dei risultati
        loading.message = 'Elaborazione esercizi della Forza...';
        await new Promise(resolve => setTimeout(resolve, 500)); // Breve pausa per fluidità visiva

        const newForceLines = result.data as string[];
        const currentForce = this.force() || [];
        this.force.set([...currentForce, ...newForceLines]);
        console.log("Forza aggiornata:", this.force());

        await loading.dismiss();
        loading = null;

        const toast = await this.toastCtrl.create({
          message: newForceLines.length > 0 
            ? `Rilevati ed inseriti ${newForceLines.length} esercizi di Forza!`
            : 'Non è stato possibile identificare alcun esercizio di Forza dall\'immagine.',
          duration: 3500,
          color: newForceLines.length > 0 ? 'success' : 'warning',
          position: 'bottom'
        });
        await toast.present();
      }
    } catch (error: any) {
      console.error("Errore durante la scansione della forza:", error);
      if (loading) {
        await loading.dismiss();
      }
      if (error?.message !== 'User cancelled photos app' && error !== 'User cancelled photos app') {
        const toast = await this.toastCtrl.create({
          message: 'Errore durante l\'analisi dell\'immagine della forza. Riprova.',
          duration: 3500,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    }
  }

  async scanWod() {
    let loading: any;
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt
      });

      if (image.base64String) {
        loading = await this.loadingCtrl.create({
          message: 'Elaborazione immagine...',
          spinner: 'crescent',
          translucent: true
        });
        await loading.present();

        // 1. Invio a Genkit
        loading.message = 'Analisi del circuito con Genkit AI...';
        const analyzeFunction = httpsCallable(this.functions, 'analyzeWodImage');
        console.log("Analisi WOD in corso...");
        const result = await analyzeFunction({
          imageBufferBase64: image.base64String,
          mimeType: `image/${image.format}`
        });

        // 2. Elaborazione dei risultati
        loading.message = 'Elaborazione esercizi del WOD...';
        await new Promise(resolve => setTimeout(resolve, 500)); // Breve pausa per fluidità visiva

        const newWodLines = result.data as string[];
        const currentWod = this.wod() || [];
        this.wod.set([...currentWod, ...newWodLines]);
        console.log("WOD aggiornato:", this.wod());

        await loading.dismiss();
        loading = null;

        const toast = await this.toastCtrl.create({
          message: newWodLines.length > 0 
            ? `Rilevati ed inseriti ${newWodLines.length} esercizi del WOD!`
            : 'Non è stato possibile identificare alcun esercizio del WOD dall\'immagine.',
          duration: 3500,
          color: newWodLines.length > 0 ? 'success' : 'warning',
          position: 'bottom'
        });
        await toast.present();
      }
    } catch (error: any) {
      console.error("Errore durante la scansione del WOD:", error);
      if (loading) {
        await loading.dismiss();
      }
      if (error?.message !== 'User cancelled photos app' && error !== 'User cancelled photos app') {
        const toast = await this.toastCtrl.create({
          message: 'Errore durante l\'analisi dell\'immagine del WOD. Riprova.',
          duration: 3500,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      }
    }
  }
  async editWod(_t38: string, index: number) {
    console.log("editing", _t38)
    const modal = await this.modalCtrl.create({
      component: ExerciseModalComponent,
      componentProps: {
        title: 'Modifica attività',
        exerciseName: _t38,
        isEditing: true
      }
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'save' && data) {
      const wodSet = this.wod() || [];
      wodSet[index] = data;
      this.wod.set([...wodSet]);
      console.log("updated wodset", this.wod());
    } else if (role === 'remove') {
      const wodSet = this.wod() || [];
      wodSet.splice(index, 1);
      this.wod.set([...wodSet]);
      console.log("remove index", index);
    }
  }
  async editForce(_t38: string, index: number) {
    console.log("editing", _t38)
    const modal = await this.modalCtrl.create({
      component: ExerciseModalComponent,
      componentProps: {
        title: 'Modifica forza',
        exerciseName: _t38,
        isEditing: true
      }
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'save' && data) {
      const forceSet = this.force() || [];
      forceSet[index] = data;
      this.force.set([...forceSet]);
      console.log("updated forceset", this.force());
    } else if (role === 'remove') {
      const forceSet = this.force() || [];
      forceSet.splice(index, 1);
      this.force.set([...forceSet]);
      console.log("remove index", index);
    }
  }
  wod2Input = signal('');
  updateWod($event: IonInputCustomEvent<InputChangeEventDetail>) {
    const exercises = this.wod() || [];
    this.wod2Input.set('');
    exercises.push(String($event.detail.value));
    this.wod.set(exercises);
    console.log('wod', $event.detail.value);
  }
  force2Input = '';
  updateForce($event: IonInputCustomEvent<InputChangeEventDetail>) {
    const forza = this.force() || [];
    this.force2Input = '';
    forza.push(String($event.detail.value));
    this.force.set(forza);
    console.log('force', this.force());
  }
  @Output() submitWod = new EventEmitter<WodModel>();
  @Output() submitLibraryWod = new EventEmitter<LibraryWodModel>();
  @Input({ required: true }) Wod = new WodModel();
  @Input() hideDate = false;
  @Input() showScoreType = false;
  @Input() initialScoreType: WodScoreType = 'free';
  @Input() allowCanonicalToggle = false;
  @Input() initialIsCanonical = false;
  date = signal(new Date());
  wod = signal<string[]>([]);
  force = signal<string[]>([]);
  title = signal('');
  note = signal('');
  hero = signal(false);
  girl = signal(false);
  benchmark = signal(false);
  scoreType = signal<WodScoreType>('free');
  isCanonical = signal(false);

  updateScoreType(event: any) {
    const val = event?.detail?.value;
    if (val === 'forTime' || val === 'weight' || val === 'free') {
      this.scoreType.set(val);
    }
  }

  updateCanonical(event: any) {
    this.isCanonical.set(Boolean(event?.detail?.checked));
  }


  ngOnChanges(changes: SimpleChanges): void {

    this.date.set(new Date(this.Wod.date));
    this.title.set(this.Wod.title);
    this.note.set(this.Wod.note);
    this.force.set(this.Wod.force || []);
    this.wod.set(this.Wod.wod || []);
    this.hero.set(this.Wod.hero);
    this.girl.set(this.Wod.girl);
    this.benchmark.set(this.Wod.benchmark);
    this.scoreType.set(this.initialScoreType || 'free');
    this.isCanonical.set(Boolean(this.initialIsCanonical));
  }
  submit() {
    this.Wod = new WodModel({
      date: this.date().getTime(),
      key: this.Wod.key,
      title: this.title(),
      note: this.note(),
      force: this.force(),
      wod: this.wod(),
      girl: this.girl(),
      hero: this.hero(),
      benchmark: this.benchmark()
    });
    this.submitWod.emit(this.Wod);
    if (this.showScoreType) {
      this.submitLibraryWod.emit(
        new LibraryWodModel({
          key: this.Wod.key,
          title: this.title(),
          note: this.note(),
          force: this.force(),
          wod: this.wod(),
          girl: this.girl(),
          hero: this.hero(),
          benchmark: this.benchmark(),
          scoreType: this.scoreType(),
          isCanonical: this.isCanonical(),
        })
      );
    }
  }
  updateNote($event: any) {
    this.note.set(String($event?.detail?.value ?? ''));
  }
  updateName($event: any) {
    this.title.set(String($event?.detail?.value ?? ''));
  }
  updateDate($event: IonDatetimeCustomEvent<DatetimeChangeEventDetail>) {
    console.log('date', $event);
    this.date.set(new Date(String($event.detail.value)));
  }

  ngOnInit() {
    this.date.set(new Date(this.Wod.date));
    this.title.set(this.Wod.title);
    this.note.set(this.Wod.note);
    this.wod.set(this.Wod.wod || []);
    this.force.set(this.Wod.force || []);
    this.hero.set(this.Wod.hero);
    this.girl.set(this.Wod.girl);
    this.benchmark.set(this.Wod.benchmark);
    this.scoreType.set(this.initialScoreType || 'free');
    this.isCanonical.set(Boolean(this.initialIsCanonical));
  }
  formatDate4Picker() {
    return this.date().toISOString().split('T')[0];
  }
}
