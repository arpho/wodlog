import { update } from '@angular/fire/database';
import { UsersService } from './../../../services/users/users.service';
import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ActivityModel } from 'src/app/models/activityModel';
import { IonGrid, IonRow, IonCol, IonCard, IonButton, IonIcon, IonFabButton, IonFab, IonFabList, IonActionSheet,IonItem, IonItemSliding, IonItemOptions, IonItemOption,ToastController,IonSearchbar, SearchbarChangeEventDetail, IonModal, IonInput, IonHeader, IonToolbar, IonTitle, IonButtons, IonContent } from "@ionic/angular/standalone";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PrestazionePipe } from "../../../pipes/prestazione/prestazione.pipe";
import { ActivityService } from 'src/app/services/activity/activity.service';
import { PaginatorComponent } from '../../paginator/paginator.component';
import { PaginationOptions } from 'src/app/models/paginationOptions';
import { IonActionSheetCustomEvent, IonSearchbarCustomEvent, OverlayEventDetail } from '@ionic/core';
import { FilterPipe } from "../../pipes/customFilter/filterPipe.pipe";
import { PrModel } from 'src/app/models/Pr';
import { text } from 'ionicons/icons';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-pr-table',
  templateUrl: './pr-table.component.html',
  styleUrls: ['./pr-table.component.scss'],
  standalone: true,
  imports:
  // eslint-disable-next-line
  [
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    PaginatorComponent,
    IonItem,
    IonSearchbar,
    IonFab,
    IonFabButton,
    IonFabList,
    IonIcon,
    IonButton,
    IonCard,
    IonCol,
    IonRow,
    IonGrid,
    CommonModule,
    FormsModule,
    IonActionSheet,
    PrestazionePipe,
    FilterPipe,
    IonModal,
    IonInput,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent
    ],
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class PrTableComponent  implements OnInit,OnChanges {

  selectedActivity: ActivityModel = new ActivityModel();
  constructor(
    private router:Router,
    private service:ActivityService,
    private users:UsersService,
    private ToastController: ToastController,
    private cdr: ChangeDetectorRef
  ) { }
actionSheetDidDismiss($event: IonActionSheetCustomEvent<OverlayEventDetail<any>>) {
switch($event.detail?.data?.action){
  case 'delete':
    console.log("delete")
    break;
  case 'newPr':
    console.log("newPr")
    console.log("adding pr 2", this.selectedActivity)
    this.addPr(this.selectedActivity)
    break;
  case 'cancel':
    console.log("cancel")
    break;
    case 'edit':
      console.log("edit")
      this.editPr(this.selectedActivity)
      break;
  default:
    console.log("default")
    break
}
  this.setOpen(false)
}

  public actionSheetButtons:any[] = [];
openActions(_t25: any) {
console.log("opening actions 4",_t25)
this.selectedActivity = _t25
this.actionSheetButtons = [
  {
    text: `Elimina ${_t25.descrizione}`,
    role: 'destructive',
    icon:'trash-outline',
    data: {
      action: 'delete',
    },
  },
  {
    text: `Modifica ${_t25.descrizione}`,
    icon:'eye',
    data: {
      action: 'edit',
    },
  },
  {
    text: `registra un nuovo pr per ${_t25.descrizione}`,
    icon:'stats-chart',
    data: {
      action: 'newPr',
    },
  },
  {
    text: 'Cancel',
    role: 'cancel',
    data: {
      action: 'cancel',
    },
  },
];

this.setOpen(true)
}

  // PR Modal State
  isModalOpen = false;
  modalTitle = '';
  modalPr = new PrModel();
  modalMinuti = 0;
  modalSecondi = 0;
  modalData = '';

addPr(activity: ActivityModel) {
  this.modalTitle = `nuovo pr per ${activity.descrizione}`;
  this.modalPr = new PrModel();
  this.modalPr.id = Date.now();
  this.modalPr.unity = activity.unity || ' Kg ';
  this.modalData = new Date().toISOString().split('T')[0];
  this.modalMinuti = 0;
  this.modalSecondi = 0;
  this.isModalOpen = true;
  this.cdr.detectChanges();
}

closeModal() {
  this.isModalOpen = false;
  this.cdr.detectChanges();
}

savePr() {
  const isSec = (this.modalPr.unity || this.selectedActivity.unity || '').includes('sec');
  if (isSec) {
    this.modalPr.prestazione = Number(this.modalMinuti) * 60 + Number(this.modalSecondi);
    this.modalPr.unity = ' sec ';
  } else {
    this.modalPr.prestazione = Number(this.modalPr.prestazione);
    this.modalPr.unity = ' Kg ';
  }
  
  this.modalPr.date = new Date(this.modalData).getTime();
  if (!this.modalPr.id) {
    this.modalPr.id = Date.now();
  }
  
  if (!this.selectedActivity.prList) {
    this.selectedActivity.prList = [];
  }

  // Remember old max before pushing the new PR
  const oldMaxPr = typeof this.selectedActivity.getMaxPr === 'function'
    ? this.selectedActivity.getMaxPr()
    : null;
  const oldMaxVal = oldMaxPr && oldMaxPr.prestazione !== undefined && oldMaxPr.prestazione !== null
    ? Number(oldMaxPr.prestazione)
    : null;

  const newVal = Number(this.modalPr.prestazione);
  this.selectedActivity.prList = [...this.selectedActivity.prList, this.modalPr];
  
  // Check if new PR is the best record
  const isNewRecord = newVal > 0 && (
    oldMaxVal === null ||
    Number.isNaN(oldMaxVal) ||
    (isSec ? newVal < oldMaxVal : newVal > oldMaxVal)
  );

  if (isNewRecord) {
    this.triggerCelebration();
  }

  this.updateActivity(this.selectedActivity).then(res => {
    // success toast handled in updateActivity
  });
  
  this.closeModal();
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
          <!-- Manici laterali -->
          <path d="M32 28 H16 C12 28 10 32 10 38 C10 52 20 62 34 64 L36 56 C25 54 18 47 18 38 C18 36 19 35 21 35 H32 Z" fill="url(#trophyGold)"/>
          <path d="M96 28 H112 C116 28 118 32 118 38 C118 52 108 62 94 64 L92 56 C103 54 110 47 110 38 C110 36 109 35 107 35 H96 Z" fill="url(#trophyGold)"/>
          <!-- Corpo della coppa -->
          <path d="M30 18 H98 V46 C98 66 83 80 64 80 C45 80 30 66 30 46 Z" fill="url(#trophyGold)"/>
          <!-- Riflesso lucido -->
          <path d="M40 24 H48 V46 C48 56 52 65 58 71 C46 67 40 57 40 45 Z" fill="rgba(255,255,255,0.45)"/>
          <!-- Stella centrale -->
          <polygon points="64,32 68,42 79,42 70,48 73,58 64,52 55,58 58,48 49,42 60,42" fill="#FFFBEB"/>
          <!-- Stelo -->
          <rect x="57" y="78" width="14" height="18" rx="3" fill="url(#trophyGold)"/>
          <rect x="46" y="94" width="36" height="8" rx="4" fill="url(#trophyGold)"/>
          <!-- Base -->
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

  filter: any = undefined;
search($event: any) {
console.log("search", $event.detail.value);
const term = $event.detail.value;
if (term && term.trim() !== '') {
  this.filter = (pr:ActivityModel) => pr.descrizione.toLowerCase().includes(term.toLowerCase());
} else {
  this.filter = undefined;
}
console.log("filtered pr", this.prList.filter(this.filter || (() => true)))
}
  paginationOptions:PaginationOptions = {
    page: 1,
    limit: 10,
    total: 0
  }

  isActionSheetOpen = false;

  setOpen(isOpen: boolean) {
    this.isActionSheetOpen = isOpen;
  }

async updateActivity(activity: ActivityModel) {

  this.service.update(this.userKey,activity).then(res=>{
    const toast = this.ToastController.create({
      message: 'Pr aggiunto',
      duration: 2000
    });
    toast.then(res=>res.present())
  }).catch(err=>{
    const toast = this.ToastController.create({
      message: 'Pr non aggiunto',
      duration: 2000
    });
    toast.then(res=>res.present())
  })
}


  async deletePr(activity: ActivityModel) {
console.log("delete pr",activity);
// Notice: We removed AlertController entirely to respect the user requirement. 
// A confirm modal or native confirm could be used if needed, or simply delete directly (since there's a destructive action sheet option).
// For now, I'll use window.confirm since AlertController is removed.
if(window.confirm(`conferma eliminazione di ${activity.descrizione}?`)) {
    const loggedUser = await this.users.getLoggedUser()
    this.service.delete(loggedUser.key, activity).then(res=>{
        const toast = this.ToastController.create({
        message: 'Pr eliminato',
        duration: 2000
        });
        toast.then(res=>res.present())
    }).catch(err=>{
        const toast = this.ToastController.create({
        message: 'Pr non eliminato',
        duration: 2000
        });
        toast.then(res=>res.present())
    })
}
}

createActivity() {
console.log("create activity")
this.router.navigateByUrl(`/create-activity`)
}
  async editPr(activity: ActivityModel) {
console.log("edit pr",activity)
this.router.navigateByUrl(`/edit-activity?activityKey=${activity.key}`)

//this.router.navigateByUrl(`/edit-activity?activityKey=${activity.key}`)
}
showPr(_t16: ActivityModel) {
}
@Input({required:true})  prList:ActivityModel[] = []
userKey:string=""

  ngOnChanges(changes: SimpleChanges): void {
this.prList = changes['prList'].currentValue
  if(this.prList.length >0){
  }
}


  async ngOnInit() {
this.userKey = (await this.users.getLoggedUser()).key

  }

}
