import { Injectable } from '@angular/core';
import {
  ref,
  orderByChild,
  equalTo,
  onValue,
  get,
  push,
  update,
  query,
} from '@angular/fire/database';
import { ResultsModel } from 'src/app/models/results';
import { Database } from '@angular/fire/database';
@Injectable({
  providedIn: 'root',
})
export class ResultsService {
  url = 'results';
  private userResultsCache = new Map<string, Promise<ResultsModel[]>>();

  constructor(private db: Database) {}

  updateResult(result: ResultsModel) {
    this.userResultsCache.delete(result.userKey);
    const refResults = ref(this.db, `${this.url}/${result.key}`);
    return update(refResults, result.serialize());
  }

  setResult(userKey: string, wodKey: string, prestazione: ResultsModel) {
    this.userResultsCache.delete(userKey);
    const refResults = ref(this.db, this.url);
    const newResultRef = push(refResults, prestazione.serialize());
    prestazione.key = newResultRef.key as string;
    return update(newResultRef, prestazione.serialize());
  }

  private getAllResultsForUser(userKey: string): Promise<ResultsModel[]> {
    const cached = this.userResultsCache.get(userKey);
    if (cached) return cached;

    const promise = new Promise<ResultsModel[]>((resolve, reject) => {
      const resultsRef = ref(this.db, this.url);
      const userResultsQuery = query(
        resultsRef,
        orderByChild('userKey'),
        equalTo(userKey)
      );
      get(userResultsQuery)
        .then((snapshot) => {
          const out: ResultsModel[] = [];
          if (snapshot.exists()) {
            snapshot.forEach((childSnapshot) => {
              const res = new ResultsModel(childSnapshot.val()).setKey(
                childSnapshot.key
              );
              out.push(res);
            });
          }
          resolve(out);
        })
        .catch((error) => {
          this.userResultsCache.delete(userKey);
          reject(error);
        });
    });

    this.userResultsCache.set(userKey, promise);
    return promise;
  }

  async getResult(userKey: string, wodKey: string): Promise<ResultsModel[]> {
    const allResults = await this.getAllResultsForUser(userKey);
    return allResults.filter((r) => r.wodKey == wodKey);
  }
}
