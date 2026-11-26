import { Injectable } from '@angular/core';
import { Observable, firstValueFrom, take } from 'rxjs';
import {
  Auth,
  User,
  authState,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private auth: Auth) {}

  login(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  getUser(): Observable<User | null> {
    return authState(this.auth);
  }

  async isUserLogged(): Promise<boolean> {
    const user = await firstValueFrom(this.getUser().pipe(take(1)));
    return !!user;
  }

  sendPasswordResetEmail(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }
}
