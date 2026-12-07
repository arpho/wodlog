export type WodScoreType = 'forTime' | 'weight' | 'free';

export interface SharedByInfo {
  uid: string;
  name: string;
  email: string;
  sharedAt: number;
}

export interface ShareWodResponse {
  sharedEmails: string[];
  notFoundEmails: string[];
  skippedSelf: boolean;
}

function toStringArray(value: unknown): string[] {
  if (!value) return [];
  const list = Array.isArray(value) ? value : Object.values(value as Record<string, unknown>);
  return list
    .map((item) => String(item ?? '').trim())
    .filter((item) => item.length > 0);
}

function toIndexedRecord(arr: string[]): Record<string, string> | undefined {
  const cleaned = arr.map((item) => String(item ?? '').trim()).filter((item) => item.length > 0);
  if (cleaned.length === 0) return undefined;
  const out: Record<string, string> = {};
  cleaned.forEach((val, idx) => {
    out[String(idx)] = val;
  });
  return out;
}

export class LibraryWodModel {
  key = '';
  title = '';
  force: string[] = [];
  wod: string[] = [];
  note = '';
  hero = false;
  girl = false;
  benchmark = false;
  scoreType: WodScoreType = 'free';
  isCanonical = false;
  createdAt: number = Date.now();
  updatedAt: number = Date.now();
  sharedBy: SharedByInfo | null = null;
  sourceBoxWodKey = '';

  constructor(args?: Partial<LibraryWodModel> | Record<string, any>) {
    this.build(args);
  }

  build(args?: Record<string, any>): this {
    if (!args) return this;
    Object.assign(this, args);
    this.title = String(args['title'] ?? this.title ?? '').trim();
    this.note = String(args['note'] ?? this.note ?? '');
    this.force = toStringArray(args['force']);
    this.wod = toStringArray(args['wod']);
    this.hero = Boolean(args['hero']);
    this.girl = Boolean(args['girl']);
    this.benchmark = Boolean(args['benchmark']);
    this.isCanonical = Boolean(args['isCanonical']);
    const rawScore = args['scoreType'];
    this.scoreType =
      rawScore === 'forTime' || rawScore === 'weight' || rawScore === 'free'
        ? rawScore
        : 'free';
    this.createdAt = Number(args['createdAt']) || Date.now();
    this.updatedAt = Number(args['updatedAt']) || this.createdAt;
    this.sharedBy = args['sharedBy']
      ? {
          uid: String(args['sharedBy'].uid || ''),
          name: String(args['sharedBy'].name || ''),
          email: String(args['sharedBy'].email || ''),
          sharedAt: Number(args['sharedBy'].sharedAt) || Date.now(),
        }
      : null;
    this.sourceBoxWodKey = String(args['sourceBoxWodKey'] || '');
    return this;
  }

  setKey(key: string): this {
    this.key = key;
    return this;
  }

  getScope(): 'canonical' | 'personal' {
    return this.isCanonical ? 'canonical' : 'personal';
  }

  isSyncableWithPr(): boolean {
    return (
      (this.hero || this.girl || this.benchmark) &&
      (this.scoreType === 'forTime' || this.scoreType === 'weight')
    );
  }

  getPrUnity(): ' Kg ' | ' sec ' {
    return this.scoreType === 'forTime' ? ' sec ' : ' Kg ';
  }

  serialize(): Record<string, any> {
    const data: Record<string, any> = {
      title: this.title.trim(),
      note: this.note || '',
      hero: Boolean(this.hero),
      girl: Boolean(this.girl),
      benchmark: Boolean(this.benchmark),
      scoreType: this.scoreType,
      isCanonical: Boolean(this.isCanonical),
      createdAt: this.createdAt || Date.now(),
      updatedAt: this.updatedAt || Date.now(),
    };
    const forceRec = toIndexedRecord(this.force);
    if (forceRec) {
      data['force'] = forceRec;
    }
    const wodRec = toIndexedRecord(this.wod);
    if (wodRec) {
      data['wod'] = wodRec;
    }
    if (this.sharedBy) {
      data['sharedBy'] = { ...this.sharedBy };
    }
    if (this.sourceBoxWodKey) {
      data['sourceBoxWodKey'] = this.sourceBoxWodKey;
    }
    return data;
  }
}

export class LibraryWodResultModel {
  id = '';
  wodKey = '';
  date: number = Date.now();
  result = '';
  numericValue: number | null = null;
  scoreType: WodScoreType = 'free';
  rpe: number | null = null;
  note = '';
  scaled = false;
  fromPr = false;
  syncedPrId: number | null = null;

  constructor(args?: Partial<LibraryWodResultModel> | Record<string, any>) {
    this.build(args);
  }

  build(args?: Record<string, any>): this {
    if (!args) return this;
    Object.assign(this, args);
    this.id = String(args['id'] ?? this.id ?? '');
    this.wodKey = String(args['wodKey'] ?? this.wodKey ?? '');
    const parsedDate =
      typeof args['date'] === 'number'
        ? args['date']
        : new Date(args['date']).getTime();
    this.date = Number.isNaN(parsedDate) ? Date.now() : parsedDate;
    this.result = String(args['result'] ?? '');
    const rawNumeric = args['numericValue'];
    this.numericValue =
      rawNumeric !== null && rawNumeric !== undefined && rawNumeric !== '' && !Number.isNaN(Number(rawNumeric))
        ? Number(rawNumeric)
        : null;
    const rawScore = args['scoreType'];
    this.scoreType =
      rawScore === 'forTime' || rawScore === 'weight' || rawScore === 'free'
        ? rawScore
        : 'free';
    const rawRpe = args['rpe'];
    this.rpe =
      rawRpe !== null && rawRpe !== undefined && rawRpe !== '' && Number(rawRpe) > 0
        ? Number(rawRpe)
        : null;
    this.note = String(args['note'] ?? '');
    this.scaled = Boolean(args['scaled']);
    this.fromPr = Boolean(args['fromPr']);
    const rawSynced = args['syncedPrId'];
    this.syncedPrId =
      rawSynced !== null && rawSynced !== undefined && rawSynced !== '' && !Number.isNaN(Number(rawSynced))
        ? Number(rawSynced)
        : null;
    return this;
  }

  setId(id: string): this {
    this.id = id;
    return this;
  }

  getDate(): string {
    return new Date(this.date).toLocaleDateString('it-IT');
  }

  static formatSeconds(totalSeconds: number): string {
    const safe = Math.max(0, Math.round(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  static parseTimeToSeconds(minutes: number, seconds: number): number {
    const m = Math.max(0, Math.floor(Number(minutes) || 0));
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    return m * 60 + s;
  }

  serialize(): Record<string, any> {
    const data: Record<string, any> = {
      id: this.id,
      wodKey: this.wodKey,
      date: this.date,
      result: this.result,
      numericValue: this.numericValue,
      scoreType: this.scoreType,
      rpe: this.rpe,
      note: this.note || '',
      scaled: Boolean(this.scaled),
    };
    if (this.syncedPrId !== null) {
      data['syncedPrId'] = this.syncedPrId;
    }
    return data;
  }
}
