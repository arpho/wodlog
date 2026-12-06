import { Injectable, inject } from '@angular/core';
import {
  Database,
  onValue,
  push,
  ref,
  remove,
  set,
  update,
} from '@angular/fire/database';
import { TrainingSessionModel, TrainingSkillModel } from 'src/app/models/training';

@Injectable({
  providedIn: 'root',
})
export class TrainingService {
  private readonly db = inject(Database);

  realtimeFetchAllSkills(
    userKey: string,
    callback: (skills: TrainingSkillModel[]) => void
  ): () => void {
    const skillsRef = ref(this.db, `trainings/${userKey}`);
    return onValue(
      skillsRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          callback([]);
          return;
        }
        const data = snapshot.val();
        const skills: TrainingSkillModel[] = [];
        Object.entries(data).forEach(([key, value]) => {
          if (value) {
            skills.push(new TrainingSkillModel(value as Record<string, any>).setKey(key));
          }
        });
        callback(skills);
      },
      (error) => {
        console.error('Errore lettura allenamenti:', error);
        callback([]);
      }
    );
  }

  realtimeFetchSkillByKey(
    userKey: string,
    skillKey: string,
    callback: (skill: TrainingSkillModel | null) => void
  ): () => void {
    const skillRef = ref(this.db, `trainings/${userKey}/${skillKey}`);
    return onValue(
      skillRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          callback(null);
          return;
        }
        callback(new TrainingSkillModel(snapshot.val()).setKey(skillKey));
      },
      (error) => {
        console.error('Errore lettura skill:', error);
        callback(null);
      }
    );
  }

  async createSkill(userKey: string, name: string): Promise<string> {
    const skillsRef = ref(this.db, `trainings/${userKey}`);
    const newSkillRef = push(skillsRef);
    const key = newSkillRef.key!;
    const skill = new TrainingSkillModel({
      key,
      name: name.trim(),
      createdAt: Date.now(),
    });
    await set(newSkillRef, skill.serialize());
    return key;
  }

  renameSkill(userKey: string, skillKey: string, name: string): Promise<void> {
    const skillRef = ref(this.db, `trainings/${userKey}/${skillKey}`);
    return update(skillRef, { name: name.trim() });
  }

  deleteSkill(userKey: string, skillKey: string): Promise<void> {
    const skillRef = ref(this.db, `trainings/${userKey}/${skillKey}`);
    return remove(skillRef);
  }

  saveSession(
    userKey: string,
    skillKey: string,
    session: TrainingSessionModel
  ): Promise<void> {
    const sessionId =
      session.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    session.id = sessionId;
    const sessionRef = ref(
      this.db,
      `trainings/${userKey}/${skillKey}/sessions/${sessionId}`
    );
    return set(sessionRef, session.serialize());
  }

  deleteSession(
    userKey: string,
    skillKey: string,
    sessionId: string
  ): Promise<void> {
    const sessionRef = ref(
      this.db,
      `trainings/${userKey}/${skillKey}/sessions/${sessionId}`
    );
    return remove(sessionRef);
  }
}

