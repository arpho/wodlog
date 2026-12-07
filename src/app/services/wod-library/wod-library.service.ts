import { Injectable, inject } from '@angular/core';
import {
  Database,
  get,
  onValue,
  push,
  ref,
  remove,
  set,
} from '@angular/fire/database';
import { Functions, httpsCallable } from '@angular/fire/functions';
import { ActivityModel } from 'src/app/models/activityModel';
import {
  LibraryWodModel,
  LibraryWodResultModel,
  ShareWodResponse,
} from 'src/app/models/libraryWod';
import { PrModel } from 'src/app/models/Pr';
import { WodModel } from 'src/app/models/wod';

export interface PrSyncOutcome {
  isNewRecord: boolean;
  createdActivity: boolean;
  activityKey: string;
  prId: number;
}

@Injectable({
  providedIn: 'root',
})
export class WodLibraryService {
  private readonly db = inject(Database);
  private readonly functions = inject(Functions);

  realtimeFetchCanonicalWods(
    callback: (wods: LibraryWodModel[]) => void
  ): () => void {
    const canonicalRef = ref(this.db, 'canonicalWods');
    return onValue(canonicalRef, (snapshot) => {
      const wods: LibraryWodModel[] = [];
      if (snapshot.exists()) {
        const raw = snapshot.val() as Record<string, any>;
        Object.entries(raw).forEach(([key, value]) => {
          if (value) {
            wods.push(
              new LibraryWodModel({ ...value, isCanonical: true }).setKey(key)
            );
          }
        });
      }
      wods.sort((a, b) => a.title.localeCompare(b.title, 'it'));
      callback(wods);
    });
  }

  realtimeFetchUserLibrary(
    uid: string,
    callback: (wods: LibraryWodModel[]) => void
  ): () => void {
    const libraryRef = ref(this.db, `wodLibrary/${uid}`);
    return onValue(libraryRef, (snapshot) => {
      const wods: LibraryWodModel[] = [];
      if (snapshot.exists()) {
        const raw = snapshot.val() as Record<string, any>;
        Object.entries(raw).forEach(([key, value]) => {
          if (value) {
            wods.push(
              new LibraryWodModel({ ...value, isCanonical: false }).setKey(key)
            );
          }
        });
      }
      wods.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
      callback(wods);
    });
  }

  realtimeFetchWodByKey(
    uid: string,
    scope: 'canonical' | 'personal',
    wodKey: string,
    callback: (wod: LibraryWodModel | null) => void
  ): () => void {
    const path =
      scope === 'canonical'
        ? `canonicalWods/${wodKey}`
        : `wodLibrary/${uid}/${wodKey}`;
    const wodRef = ref(this.db, path);
    return onValue(wodRef, (snapshot) => {
      if (!snapshot.exists()) {
        callback(null);
        return;
      }
      callback(
        new LibraryWodModel({
          ...snapshot.val(),
          isCanonical: scope === 'canonical',
        }).setKey(wodKey)
      );
    });
  }

  realtimeFetchWodResults(
    uid: string,
    wodKey: string,
    callback: (results: LibraryWodResultModel[]) => void
  ): () => void {
    const resultsRef = ref(this.db, `wodLibraryResults/${uid}/${wodKey}`);
    return onValue(resultsRef, (snapshot) => {
      const results: LibraryWodResultModel[] = [];
      if (snapshot.exists()) {
        const raw = snapshot.val() as Record<string, any>;
        Object.entries(raw).forEach(([id, value]) => {
          if (value) {
            results.push(
              new LibraryWodResultModel({ ...value, wodKey }).setId(id)
            );
          }
        });
      }
      results.sort((a, b) => {
        if (b.date !== a.date) return b.date - a.date;
        return b.id.localeCompare(a.id);
      });
      callback(results);
    });
  }

  async createUserWod(uid: string, wod: LibraryWodModel): Promise<string> {
    const now = Date.now();
    wod.isCanonical = false;
    wod.createdAt = wod.createdAt || now;
    wod.updatedAt = now;
    const newRef = push(ref(this.db, `wodLibrary/${uid}`));
    const key = newRef.key || String(now);
    wod.setKey(key);
    await set(newRef, wod.serialize());
    return key;
  }

  async updateUserWod(uid: string, wod: LibraryWodModel): Promise<void> {
    wod.isCanonical = false;
    wod.updatedAt = Date.now();
    await set(ref(this.db, `wodLibrary/${uid}/${wod.key}`), wod.serialize());
  }

  async deleteUserWod(uid: string, wodKey: string): Promise<void> {
    await remove(ref(this.db, `wodLibrary/${uid}/${wodKey}`));
  }

  async createCanonicalWod(wod: LibraryWodModel): Promise<string> {
    const now = Date.now();
    wod.isCanonical = true;
    wod.sharedBy = null;
    wod.createdAt = wod.createdAt || now;
    wod.updatedAt = now;
    const newRef = push(ref(this.db, 'canonicalWods'));
    const key = newRef.key || String(now);
    wod.setKey(key);
    await set(newRef, wod.serialize());
    return key;
  }

  async updateCanonicalWod(wod: LibraryWodModel): Promise<void> {
    wod.isCanonical = true;
    wod.sharedBy = null;
    wod.updatedAt = Date.now();
    await set(ref(this.db, `canonicalWods/${wod.key}`), wod.serialize());
  }

  async deleteCanonicalWod(wodKey: string): Promise<void> {
    await remove(ref(this.db, `canonicalWods/${wodKey}`));
  }

  async copyBoxWodToLibrary(uid: string, boxWod: WodModel): Promise<string> {
    const libraryWod = new LibraryWodModel({
      title:
        boxWod.title?.trim() ||
        `WOD del ${new Date(boxWod.date).toLocaleDateString('it-IT')}`,
      force: Array.isArray(boxWod.force) ? [...boxWod.force] : [],
      wod: Array.isArray(boxWod.wod) ? [...boxWod.wod] : [],
      note: boxWod.note || '',
      hero: Boolean(boxWod.hero),
      girl: Boolean(boxWod.girl),
      benchmark: Boolean(boxWod.benchmark),
      scoreType: 'free',
      isCanonical: false,
      sourceBoxWodKey: boxWod.key || '',
    });
    return this.createUserWod(uid, libraryWod);
  }

  async saveWodResult(
    uid: string,
    wodKey: string,
    result: LibraryWodResultModel
  ): Promise<string> {
    result.wodKey = wodKey;
    if (result.id) {
      await set(
        ref(this.db, `wodLibraryResults/${uid}/${wodKey}/${result.id}`),
        result.serialize()
      );
      return result.id;
    }
    const newRef = push(ref(this.db, `wodLibraryResults/${uid}/${wodKey}`));
    const id = newRef.key || String(Date.now());
    result.setId(id);
    await set(newRef, result.serialize());
    return id;
  }

  async deleteWodResult(
    uid: string,
    wodKey: string,
    resultId: string
  ): Promise<void> {
    await remove(ref(this.db, `wodLibraryResults/${uid}/${wodKey}/${resultId}`));
  }

  async shareWodByEmails(
    wod: LibraryWodModel,
    recipientEmails: string[]
  ): Promise<ShareWodResponse> {
    const shareFn = httpsCallable<
      { wod: Record<string, any>; recipientEmails: string[] },
      ShareWodResponse
    >(this.functions, 'shareLibraryWod');

    const payloadWod = {
      title: wod.title,
      force: wod.force,
      wod: wod.wod,
      note: wod.note,
      hero: wod.hero,
      girl: wod.girl,
      benchmark: wod.benchmark,
      scoreType: wod.scoreType,
    };

    const response = await shareFn({
      wod: payloadWod,
      recipientEmails,
    });
    return response.data;
  }

  async findMatchingPrActivity(
    uid: string,
    wodTitle: string
  ): Promise<ActivityModel | null> {
    const normalizedTitle = wodTitle.trim().toLowerCase();
    if (!normalizedTitle) return null;

    const snapshot = await get(ref(this.db, `activities/${uid}`));
    if (!snapshot.exists()) return null;

    const raw = snapshot.val() as Record<string, any>;
    for (const [key, value] of Object.entries(raw)) {
      if (!value) continue;
      const candidate = new ActivityModel(value).setKey(key);
      if (candidate.descrizione.trim().toLowerCase() === normalizedTitle) {
        return candidate;
      }
    }
    return null;
  }

  async syncResultToPr(
    uid: string,
    wod: LibraryWodModel,
    result: LibraryWodResultModel
  ): Promise<PrSyncOutcome> {
    if (result.numericValue === null || Number.isNaN(result.numericValue)) {
      throw new Error('Valore numerico mancante per la sincronizzazione PR.');
    }

    const unity = wod.getPrUnity();
    const prId = Date.now();
    const noteParts: string[] = [];
    if (result.scaled) noteParts.push('Scalato');
    if (result.note?.trim()) noteParts.push(result.note.trim());

    const newPr = new PrModel({
      id: prId,
      date: result.date,
      prestazione: result.numericValue,
      unity,
      note: noteParts.join(' - '),
    });

    const existing = await this.findMatchingPrActivity(uid, wod.title);

    if (existing) {
      const prevMax = existing.getMaxPr();
      const prevVal = prevMax ? Number(prevMax.prestazione) : null;
      const isNewRecord =
        prevVal === null || Number.isNaN(prevVal)
          ? true
          : existing.unity.includes('sec')
          ? result.numericValue < prevVal
          : result.numericValue > prevVal;

      existing.prList = [...(existing.prList || []), newPr];
      await set(
        ref(this.db, `activities/${uid}/${existing.key}`),
        existing.serialize()
      );
      return {
        isNewRecord,
        createdActivity: false,
        activityKey: existing.key,
        prId,
      };
    }

    const newActivity = new ActivityModel({
      descrizione: wod.title.trim(),
      date: result.date,
      hero: Boolean(wod.hero),
      girl: Boolean(wod.girl),
      typePr: wod.benchmark ? 'benchmark' : 'regular',
      unity,
      prList: [newPr],
    });

    const pushedRef = push(ref(this.db, `activities/${uid}`));
    const activityKey = pushedRef.key || String(prId);
    newActivity.setKey(activityKey);
    await set(pushedRef, newActivity.serialize());

    return {
      isNewRecord: true,
      createdActivity: true,
      activityKey,
      prId,
    };
  }
}
