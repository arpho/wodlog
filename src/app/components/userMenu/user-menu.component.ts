import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import {
  IonButton,
  IonIcon,
  IonPopover,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonAvatar,
  IonText,
  IonThumbnail
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personCircleOutline,
  logOutOutline,
  personOutline,
  listOutline,
  settingsOutline,
  homeOutline,
  peopleOutline,
  shieldCheckmarkOutline,
  cloudDownloadOutline
} from 'ionicons/icons';
import { UsersService } from 'src/app/services/users/users.service';
import { AppUpdateService } from 'src/app/services/app-update/app-update.service';
import { UserModel } from 'src/app/models/userModel';
import { Md5 } from 'ts-md5';
import packageInfo from '../../../../package.json';

@Component({
  selector: 'app-user-menu',
  templateUrl: './user-menu.component.html',
  styleUrls: ['./user-menu.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    IonButton,
    IonIcon,
    IonPopover,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonAvatar,
    IonText,
    IonThumbnail
  ]
})
export class UserMenuComponent implements OnInit {
  public triggerId = 'user-menu-trigger-' + Math.random().toString(36).substring(2, 9);
  private usersService = inject(UsersService);
  private router = inject(Router);
  protected appUpdate = inject(AppUpdateService);

  loggedUser = signal<UserModel>(new UserModel());
  gravatarUrl = signal<string>('');
  appVersion = signal<string>(packageInfo.version);

  constructor() {
    addIcons({
      personCircleOutline,
      cloudDownloadOutline,
      homeOutline,
      personOutline,
      listOutline,
      shieldCheckmarkOutline,
      settingsOutline,
      logOutOutline,
      peopleOutline
    });
  }

  async ngOnInit() {
    const user = await this.usersService.getLoggedUser();
    if (user) {
      this.loggedUser.set(user);
      if (user.email) {
        const hash = Md5.hashStr(user.email.trim().toLowerCase());
        this.gravatarUrl.set(`https://www.gravatar.com/avatar/${hash}?d=mp&s=200`);
      }
    }
  }

  openHome() {
    this.router.navigate(['/home']);
  }

  openProfile() {
    this.router.navigate(['/profile']);
  }

  openChangelog() {
    this.router.navigate(['/changelog']);
  }

  openSettings() {
    this.router.navigate(['/settings']);
  }

  openPrList() {
    this.router.navigate(['/pr-list']);
  }

  openWodList() {
    this.router.navigate(['/wods-list']);
  }

  openWodLibrary() {
    this.router.navigate(['/wod-library']);
  }

  openTrainings() {
    this.router.navigate(['/trainings']);
  }

  openUserManagement() {
    this.router.navigate(['/users']);
  }

  applyUpdate() {
    void this.appUpdate.applyUpdate();
  }

  logout() {
    try {
      this.usersService.logout();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Errore durante il logout:', error);
    }
  }
}
