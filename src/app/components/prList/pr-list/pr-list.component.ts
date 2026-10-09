import { IonSearchbar } from '@ionic/angular/standalone';
import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  Input,
  EventEmitter,
  Output,
  OnChanges,
  SimpleChanges,
  signal,
  ChangeDetectorRef
} from '@angular/core';
import { PrModel } from 'src/app/models/Pr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonButton,
  IonIcon,
  IonFabButton,
  IonFab,
  IonButtons,
  IonContent,
  IonHeader,
  IonTab,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonTitle,
  IonToolbar,
  IonModal,
  IonItem,
  IonInput,
  ToastController,
} from '@ionic/angular/standalone';
import { PrestazionePipe } from 'src/app/pipes/prestazione/prestazione.pipe';
import { CustomSorterPipe } from '../../pipes/customSorter.pipe';
import { PaginatorComponent } from '../../paginator/paginator.component';
import { PaginationOptions } from 'src/app/models/paginationOptions';
import { FilterPipe } from "../../pipes/customFilter/filterPipe.pipe";
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-pr-list',
  templateUrl: './pr-list.component.html',
  styleUrls: ['./pr-list.component.scss'],
  standalone: true,
  imports: [
    IonButtons,
    IonFab,
    CommonModule,
    FormsModule,
    IonGrid,
    IonCard,
    IonCol,
    IonRow,
    IonIcon,
    IonButton,
    PrestazionePipe,
    PaginatorComponent,
    CustomSorterPipe,
    IonSearchbar,
    FilterPipe,
    IonContent, IonHeader, IonIcon, IonTab, IonTabBar, IonTabButton, IonTabs, IonTitle, IonToolbar,
    IonModal, IonItem, IonInput
],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrListComponent implements OnInit, OnChanges {
  pr = new PrModel();

  sorter = (a: PrModel, b: PrModel) => {
    return b.date - a.date;
  };
  paginationOptions: PaginationOptions = {
    page: 0,
    limit: 10,
    total: 0,
  };
  $prList = signal<PrModel[]>([]);
  @Input() prList: PrModel[] = [];
  @Input() unity: string = ' Kg ';
  @Output() editedPrList = new EventEmitter<PrModel[]>();
  filter: any = undefined;

  isModalOpen = false;
  modalTitle = '';
  modalPr = new PrModel();
  modalMinuti = 0;
  modalSecondi = 0;
  modalData = '';
  
  openModal(pr: PrModel, title: string) {
    this.modalTitle = title;
    this.modalPr = Object.assign(new PrModel(), pr); // Copia per non modificare direttamente l'oggetto in lista
    this.modalData = new Date(this.modalPr.date).toISOString().split('T')[0];
    
    if (this.unity.includes('sec')) {
      this.modalMinuti = Math.floor(Number(this.modalPr.prestazione) / 60) || 0;
      this.modalSecondi = Number(this.modalPr.prestazione) % 60 || 0;
    }
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.cdr.detectChanges();
  }

  savePr() {
    const isNew = !this.prList || !this.prList.some(p => p.id === this.modalPr.id);

    if (this.unity.includes('sec')) {
      this.modalPr.prestazione = Number(this.modalMinuti) * 60 + Number(this.modalSecondi);
      this.modalPr.unity = ' sec ';
    } else {
      this.modalPr.prestazione = Number(this.modalPr.prestazione);
      this.modalPr.unity = ' Kg ';
    }
    
    this.modalPr.date = new Date(this.modalData).getTime();

    // Check old max
    const oldMaxPr = this.getMaxPr(this.prList, this.unity);
    const oldMaxVal = oldMaxPr ? Number(oldMaxPr.prestazione) : null;

    const index = this.prList.findIndex(p => p.id === this.modalPr.id);
    if (index > -1) {
      this.prList[index] = this.modalPr;
      this.prList = [...this.prList];
    } else {
      this.prList = [...this.prList, this.modalPr];
    }
    
    // Check new max
    const newMaxPr = this.getMaxPr(this.prList, this.unity);
    if (isNew && newMaxPr && newMaxPr.id === this.modalPr.id) {
      if (oldMaxVal === null || (this.unity.includes('Kg') ? Number(this.modalPr.prestazione) > oldMaxVal : Number(this.modalPr.prestazione) < oldMaxVal)) {
        this.triggerCelebration();
      }
    }

    this.$prList.set(this.prList);
    this.editedPrList.emit(this.prList);
    this.closeModal();
  }

  getMaxPr(list: PrModel[], unity: string) {
    if (!list || list.length === 0) return null;
    if (unity.includes('Kg')) {
       return [...list].sort((a,b)=>b.date - a.date).sort((a,b) => Number(b.prestazione) - Number(a.prestazione))[0];
    } else {
       return [...list].sort((a,b) => Number(a.prestazione) - Number(b.prestazione))[0];
    }
  }

  triggerCelebration() {
    const duration = 2500;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } }));
    }, 250);

    this.ToastController.create({
      message: '🏆 Nuovo Record Personale! 🏆',
      duration: 3000,
      position: 'top',
      color: 'warning'
    }).then(t => t.present());
  }

  addPr() {
    const pr = new PrModel();
    this.openModal(pr, 'Nuovo PR');
  }

  editPr(pr: PrModel) {
    this.openModal(pr, 'Modifica PR');
  }

  showDate(arg0: number) {
    return new Date(arg0).toLocaleDateString();
  }

  constructor(private cdr: ChangeDetectorRef, private ToastController: ToastController) {}
  
  ngOnChanges(changes: SimpleChanges): void {
    this.$prList.set(this.prList);
  }

  ngOnInit() {
    this.$prList.set(this.prList);
  }
}

