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
  isEditingModal = false;
  editingIndex = -1;
  modalTitle = '';
  modalPr = new PrModel();
  modalMinuti = 0;
  modalSecondi = 0;
  modalData = '';
  
  openModal(pr: PrModel, title: string, isEditing = false, index = -1) {
    this.modalTitle = title;
    this.isEditingModal = isEditing;
    this.editingIndex = index;
    this.modalPr = Object.assign(new PrModel(), pr); // Copia per non modificare direttamente l'oggetto in lista
    if (!isEditing && !this.modalPr.id) {
      this.modalPr.id = Date.now();
    }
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
    const isSec = this.unity.includes('sec');
    if (isSec) {
      this.modalPr.prestazione = Number(this.modalMinuti) * 60 + Number(this.modalSecondi);
      this.modalPr.unity = ' sec ';
    } else {
      this.modalPr.prestazione = Number(this.modalPr.prestazione);
      this.modalPr.unity = ' Kg ';
    }
    
    this.modalPr.date = new Date(this.modalData).getTime();

    // Check old max (excluding the item being edited if editing)
    const currentList = this.prList || [];
    const comparisonList = this.isEditingModal && this.editingIndex > -1
      ? currentList.filter((_, idx) => idx !== this.editingIndex)
      : currentList;
    const oldMaxPr = this.getMaxPr(comparisonList, this.unity);
    const oldMaxVal = oldMaxPr && oldMaxPr.prestazione !== undefined && oldMaxPr.prestazione !== null
      ? Number(oldMaxPr.prestazione)
      : null;

    if (this.isEditingModal && this.editingIndex > -1) {
      this.prList[this.editingIndex] = this.modalPr;
      this.prList = [...this.prList];
    } else {
      if (!this.modalPr.id) {
        this.modalPr.id = Date.now();
      }
      this.prList = [...currentList, this.modalPr];
    }
    
    const newVal = Number(this.modalPr.prestazione);
    const isNewRecord = newVal > 0 && (
      oldMaxVal === null ||
      Number.isNaN(oldMaxVal) ||
      (isSec ? newVal < oldMaxVal : newVal > oldMaxVal)
    );

    if (isNewRecord) {
      this.triggerCelebration();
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
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10002 };

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } }));
    }, 250);

    this.showTrophyOverlay();

    this.ToastController.create({
      message: '🏆 Nuovo Record Personale! 🏆',
      duration: 3000,
      position: 'top',
      color: 'warning'
    }).then(t => t.present());
  }

  showTrophyOverlay() {
    const existing = document.querySelector('.pr-trophy-overlay');
    if (existing) {
      existing.remove();
    }

    const overlay = document.createElement('div');
    overlay.className = 'pr-trophy-overlay';
    overlay.innerHTML = `
      <div class="pr-trophy-card">
        <div class="pr-trophy-glow"></div>
        <div class="pr-trophy-icon-wrap">
          <svg class="pr-trophy-svg" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="trophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFF3A1" />
                <stop offset="35%" stop-color="#FFD700" />
                <stop offset="75%" stop-color="#F59E0B" />
                <stop offset="100%" stop-color="#B45309" />
              </linearGradient>
              <linearGradient id="trophyBase" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#4B5563" />
                <stop offset="100%" stop-color="#1F2937" />
              </linearGradient>
            </defs>
            <path d="M32 28 H16 C12 28 10 32 10 38 C10 52 20 62 34 64 L36 56 C25 54 18 47 18 38 C18 36 19 35 21 35 H32 Z" fill="url(#trophyGold)"/>
            <path d="M96 28 H112 C116 28 118 32 118 38 C118 52 108 62 94 64 L92 56 C103 54 110 47 110 38 C110 36 109 35 107 35 H96 Z" fill="url(#trophyGold)"/>
            <path d="M30 18 H98 V46 C98 66 83 80 64 80 C45 80 30 66 30 46 Z" fill="url(#trophyGold)"/>
            <path d="M40 24 H48 V46 C48 56 52 65 58 71 C46 67 40 57 40 45 Z" fill="rgba(255,255,255,0.45)"/>
            <polygon points="64,32 68,42 79,42 70,48 73,58 64,52 55,58 58,48 49,42 60,42" fill="#FFFBEB"/>
            <rect x="57" y="78" width="14" height="18" rx="3" fill="url(#trophyGold)"/>
            <rect x="46" y="94" width="36" height="8" rx="4" fill="url(#trophyGold)"/>
            <path d="M38 102 H90 L94 116 H34 Z" fill="url(#trophyBase)"/>
            <rect x="48" y="106" width="32" height="6" rx="2" fill="url(#trophyGold)"/>
          </svg>
        </div>
        <div class="pr-trophy-title">NUOVO RECORD!</div>
        <div class="pr-trophy-subtitle">Nuovo Personal Record registrato</div>
      </div>
    `;

    const removeOverlay = () => {
      overlay.classList.add('pr-trophy-fade-out');
      setTimeout(() => overlay.remove(), 350);
    };

    overlay.addEventListener('click', removeOverlay);
    document.body.appendChild(overlay);
    setTimeout(removeOverlay, 2700);
  }

  addPr() {
    const pr = new PrModel();
    pr.id = Date.now();
    this.openModal(pr, 'Nuovo PR', false, -1);
  }

  editPr(pr: PrModel) {
    const idx = (this.prList || []).indexOf(pr);
    this.openModal(pr, 'Modifica PR', true, idx);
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

