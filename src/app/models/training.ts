export class TrainingSessionModel {
  id = '';
  date: number = Date.now();
  notes = '';
  rpe: number | null = null;

  constructor(args?: Partial<TrainingSessionModel> | Record<string, any>) {
    this.build(args);
  }

  build(args?: Partial<TrainingSessionModel> | Record<string, any>): this {
    if (args) {
      Object.assign(this, args);
      const parsedDate = new Date(this.date).getTime();
      this.date = Number.isNaN(parsedDate) ? Date.now() : parsedDate;
      if (this.rpe !== null && this.rpe !== undefined) {
        const numRpe = Number(this.rpe);
        this.rpe = !Number.isNaN(numRpe) && numRpe >= 1 && numRpe <= 10 ? numRpe : null;
      } else {
        this.rpe = null;
      }
      this.notes = this.notes ? String(this.notes) : '';
      this.id = this.id ? String(this.id) : '';
    }
    return this;
  }

  getDate(): string {
    return new Date(this.date).toLocaleDateString();
  }

  serialize(): Record<string, any> {
    const data: Record<string, any> = {
      id: this.id,
      date: this.date,
      notes: this.notes,
    };
    if (this.rpe !== null && this.rpe >= 1 && this.rpe <= 10) {
      data['rpe'] = this.rpe;
    }
    return data;
  }
}

export class TrainingSkillModel {
  key = '';
  name = '';
  createdAt: number = Date.now();
  sessions: TrainingSessionModel[] = [];

  constructor(args?: Partial<TrainingSkillModel> | Record<string, any>) {
    this.build(args);
  }

  setKey(key: string): this {
    this.key = key;
    return this;
  }

  build(args?: Partial<TrainingSkillModel> | Record<string, any>): this {
    if (args) {
      this.key = args['key'] ? String(args['key']) : this.key;
      this.name = args['name'] ? String(args['name']) : '';
      const parsedCreated = args['createdAt'] ? new Date(args['createdAt']).getTime() : this.createdAt;
      this.createdAt = Number.isNaN(parsedCreated) ? Date.now() : parsedCreated;

      const rawSessions = args['sessions'];
      if (Array.isArray(rawSessions)) {
        this.sessions = rawSessions
          .filter(Boolean)
          .map((s) => new TrainingSessionModel(s));
      } else if (rawSessions && typeof rawSessions === 'object') {
        this.sessions = Object.entries(rawSessions)
          .filter(([, value]) => Boolean(value))
          .map(([id, value]) =>
            new TrainingSessionModel({ ...(value as Record<string, any>), id })
          );
      } else {
        this.sessions = [];
      }
    }
    return this;
  }

  getLastSession(): TrainingSessionModel | null {
    if (!this.sessions || this.sessions.length === 0) return null;
    return [...this.sessions].sort((a, b) => {
      if (b.date !== a.date) return b.date - a.date;
      return b.id.localeCompare(a.id);
    })[0];
  }

  getLastSessionDate(): string {
    const last = this.getLastSession();
    return last ? last.getDate() : '';
  }

  serialize(): Record<string, any> {
    const data: Record<string, any> = {
      key: this.key,
      name: this.name,
      createdAt: this.createdAt,
    };
    if (this.sessions && this.sessions.length > 0) {
      const sessionsMap: Record<string, any> = {};
      for (const session of this.sessions) {
        const sessionId = session.id || String(Date.now());
        session.id = sessionId;
        sessionsMap[sessionId] = session.serialize();
      }
      data['sessions'] = sessionsMap;
    }
    return data;
  }
}

