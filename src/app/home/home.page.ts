import { UserMenuComponent } from '../components/userMenu/user-menu.component';
import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonGrid, IonRow, IonCol, IonButtons } from '@ionic/angular/standalone';
import { HeaderComponent } from "../components/headerComponent/header/header.component";
import { UsersService } from '../services/users/users.service';
import { UserModel } from '../models/userModel';
import { menu, alertCircleOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Router } from '@angular/router';
import { HomeSquareComponent } from '../components/home-square/home-square.component';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification/notification.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonButtons,
    UserMenuComponent,
    IonCol,
    IonRow,
    IonGrid,
    IonIcon,
    HomeSquareComponent,
    CommonModule,
    IonButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    HeaderComponent,
  ],
})
export class HomePage implements OnInit, OnDestroy {
  user = new UserModel();
  title = "";
  pendingNotificationsCount = signal<number>(0);
  private notificationsSubscription?: Subscription;

  constructor(
    private users: UsersService,
    private router: Router,
    private notificationService: NotificationService
  ) {
    addIcons({ menu, alertCircleOutline });
  }

  get isAdmin(): boolean {
    return this.user?.role === 'editor' || this.user?.role === 'superuser';
  }

  async ngOnInit(): Promise<void> {
    this.user = await this.users.getLoggedUser();
    this.title = `Benvenuto ${this.user.firstName} ${this.user.lastName}`;

    if (this.isAdmin) {
      this.notificationsSubscription = this.users.getPendingNotifications().subscribe((notifs) => {
        const pending = notifs.filter(n => !n.read);
        
        if (pending.length > this.pendingNotificationsCount()) {
          this.notificationService.showNotification(
            'WodLog - Utenti da abilitare',
            `Ci sono ${pending.length} utenti in attesa di essere abilitati!`
          );
        }
        
        this.pendingNotificationsCount.set(pending.length);
      });
    }
  }

  ngOnDestroy() {
    if (this.notificationsSubscription) {
      this.notificationsSubscription.unsubscribe();
    }
  }

  goToUserManagement() {
    this.router.navigate(['/users']);
  }
}
