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
import { PrModel, triggerPrCelebration } from 'src/app/models/Pr';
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

@Component({
  selector: 'app-pr-list',
  templateUrl: './pr-list.component.html',
  styleUrls: ['./pr-list.component.scss'],
  standalone: true,
  imports: [
    IonButtons,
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
    FilterPipe,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonModal,
    IonItem,
    IonInput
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
    triggerPrCelebration(this.ToastController);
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

