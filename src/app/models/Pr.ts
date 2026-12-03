import confetti from 'canvas-confetti';
import { ToastController } from '@ionic/angular/standalone';

export class PrModel{
id = 0;
unity:" Kg "|" sec " = " Kg ";
date = new Date().getTime();
prestazione:number|string  = 0;
note = "";
stringifiedDate=""



constructor(args?:{}){
  this.build(args)
}
build(args?:{}){
  Object.assign(this,args);
  this.prestazione= Number (this.prestazione);
  this.date = new Date(this.date).getTime();
if(Number.isNaN(this.date))
this.date = new Date(this.stringifiedDate).getTime();
  return this
}
getDate(){
  return new Date(this.date).toLocaleDateString();
}
serialize(){
  return {
    prestazione: this.prestazione,
    id:this.id,
    date:this.date,
    unity:this.unity,
    note:this.note
  }
}

}

export function triggerPrCelebration(toastCtrl?: ToastController): Promise<void> {
  const duration = 2500;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10002 };

  const interval: any = setInterval(() => {
    const timeLeft = animationEnd - Date.now();
    if (timeLeft <= 0) {
      return clearInterval(interval);
    }
    const particleCount = 50 * (timeLeft / duration);
    confetti(
      Object.assign({}, defaults, {
        particleCount,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
      })
    );
  }, 250);

  const overlayDone = showTrophyOverlay();

  if (toastCtrl) {
    toastCtrl
      .create({
        message: '🏆 Nuovo Record Personale! 🏆',
        duration: 3000,
        position: 'top',
        color: 'warning',
      })
      .then((t) => t.present());
  }

  return overlayDone;
}

export function showTrophyOverlay(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  const existing = document.querySelector('.pr-trophy-overlay');
  if (existing) {
    existing.remove();
  }

  return new Promise<void>((resolve) => {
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

    let closed = false;
    let autoCloseTimer: ReturnType<typeof setTimeout>;
    const removeOverlay = () => {
      if (closed) return;
      closed = true;
      clearTimeout(autoCloseTimer);
      overlay.classList.add('pr-trophy-fade-out');
      setTimeout(() => {
        overlay.remove();
        resolve();
      }, 350);
    };

    overlay.addEventListener('click', removeOverlay);
    document.body.appendChild(overlay);
    autoCloseTimer = setTimeout(removeOverlay, 2700);
  });
}
