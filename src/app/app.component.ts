import { Component, OnInit, ApplicationRef } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Router, NavigationEnd } from '@angular/router';
import { IonApp, IonIcon, IonRouterOutlet, ToastController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cloudDownloadOutline } from 'ionicons/icons';
import { filter } from 'rxjs';
import { ThemeService } from './services/theme/theme.service';
import { getDatabase, ref, onValue } from '@angular/fire/database';
import { NotificationService } from './services/notification/notification.service';
import { AppUpdateService } from './services/app-update/app-update.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [IonApp, IonIcon, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  private dbUnsubscribe: (() => void) | null = null;

  constructor(
    private _auth: Auth,
    private router: Router,
    private toastCtrl: ToastController,
    private themeService: ThemeService,
    private notificationService: NotificationService,
    private appRef: ApplicationRef,
    protected appUpdateService: AppUpdateService
  ) {
    addIcons({ cloudDownloadOutline });
    this.themeService.initializeTheme();

    let previousEnabledState: boolean | null = null;

    _auth.onAuthStateChanged((user) => {
      if (this.dbUnsubscribe) {
        this.dbUnsubscribe();
        this.dbUnsubscribe = null;
      }

      if (user) {
        console.log("user is logged", user);

        // Inizializza la registrazione dei token di notifica push per l'utente loggato
        this.notificationService.registerFCMToken(user.uid)
          .catch(err => {
            console.error('Errore durante la registrazione del token notifica:', err);
          });

        const db = getDatabase();
        const userRef = ref(db, `userProfile/${user.uid}`);

        this.dbUnsubscribe = onValue(userRef, async (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            const isEnabled = data.enabled === undefined ? true : data.enabled;

            // Se lo stato dell'utente cambia da disabilitato (false) ad abilitato (true)
            if (previousEnabledState === false && isEnabled === true) {
              console.log("User enabled state transitioned from false to true!");

              // 1. Forza il refresh del token di autenticazione per aggiornare i claims locali
              try {
                await user.getIdToken(true);
                console.log("Auth token refreshed successfully.");
              } catch (tokenErr) {
                console.error("Errore durante il refresh del token:", tokenErr);
              }

              // 2. Mostra la notifica Toast istantanea riportante il nome dell'app "WodLog"
              const toast = await this.toastCtrl.create({
                message: 'WodLog: Il tuo account è stato abilitato! Tutte le funzionalità sono ora attive.',
                position: 'top',
                duration: 6000,
                color: 'success',
                buttons: [
                  {
                    text: 'Ok',
                    role: 'cancel'
                  }
                ]
              });
              await toast.present();

              // 3. Mostra la notifica di sistema (Web/Nativa)
              this.notificationService.showNotification(
                'WodLog',
                'Il tuo account è stato abilitato! Tutte le funzionalità sono ora attive.'
              );
            }

            previousEnabledState = isEnabled;
          } else {
            previousEnabledState = false;
          }
        }, (err) => {
          console.error("Errore nell'ascolto del profilo utente:", err);
        });

      }
      else {
        console.log("user is not logged")
        this.router.navigate(['/login'])
        previousEnabledState = null;
      }
    })
  }

  ngOnInit() {
    // Sottoscrizione per forzare la change detection al completamento della navigazione (fondamentale in Zoneless)
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      setTimeout(() => this.appRef.tick(), 0);
    });

    this.appUpdateService.init();
  }

  applyUpdate(): void {
    void this.appUpdateService.applyUpdate();
  }
}
