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
switch($event.detail.data.action){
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
  this.modalPr.unity = activity.unity;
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
  const isNew = !this.selectedActivity.prList || !this.selectedActivity.prList.some(p => p.id === this.modalPr.id);

  if (this.modalPr.unity.includes('sec')) {
    this.modalPr.prestazione = Number(this.modalMinuti) * 60 + Number(this.modalSecondi);
    this.modalPr.unity = ' sec ';
  } else {
    this.modalPr.prestazione = Number(this.modalPr.prestazione);
    this.modalPr.unity = ' Kg ';
  }
  
  this.modalPr.date = new Date(this.modalData).getTime();
  
  if (!this.selectedActivity.prList) {
    this.selectedActivity.prList = [];
  }

  // Remember old max
  const oldMaxPr = this.selectedActivity.getMaxPr();
  const oldMaxVal = oldMaxPr ? Number(oldMaxPr.prestazione) : null;

  this.selectedActivity.prList.push(this.modalPr);
  
  // Check new max
  const newMaxPr = this.selectedActivity.getMaxPr();
  if (isNew && newMaxPr && newMaxPr.id === this.modalPr.id) {
    if (oldMaxVal === null || (this.modalPr.unity.includes('Kg') ? Number(this.modalPr.prestazione) > oldMaxVal : Number(this.modalPr.prestazione) < oldMaxVal)) {
      this.triggerCelebration();
    }
  }

  this.updateActivity(this.selectedActivity).then(res => {
    // success toast handled in updateActivity
  });
  
  this.closeModal();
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
