import { TrainingSessionModel, TrainingSkillModel } from './training';

describe('Training Models', () => {
  it('should normalize optional RPE in TrainingSessionModel', () => {
    const withoutRpe = new TrainingSessionModel({
      id: 's1',
      date: new Date('2026-12-01').getTime(),
      notes: 'Intervalli 6x400m',
    });
    expect(withoutRpe.rpe).toBeNull();
    expect(withoutRpe.serialize()['rpe']).toBeUndefined();

    const withRpe = new TrainingSessionModel({
      id: 's2',
      date: new Date('2026-12-02').getTime(),
      notes: 'Lungo veloce 10km',
      rpe: 8,
    });
    expect(withRpe.rpe).toBe(8);
    expect(withRpe.serialize()['rpe']).toBe(8);

    const invalidRpe = new TrainingSessionModel({
      id: 's3',
      date: new Date('2026-12-03').getTime(),
      notes: 'Test',
      rpe: 0,
    });
    expect(invalidRpe.rpe).toBeNull();
  });

  it('should deserialize sessions map and find the latest session in TrainingSkillModel', () => {
    const d1 = new Date('2026-11-20').getTime();
    const d2 = new Date('2026-12-05').getTime();
    const skill = new TrainingSkillModel({
      name: 'Corsa',
      sessions: {
        s1: { date: d1, notes: 'Corsa lenta' },
        s2: { date: d2, notes: 'Lungo veloce', rpe: 7 },
      },
    }).setKey('skill-corsa');

    expect(skill.key).toBe('skill-corsa');
    expect(skill.sessions.length).toBe(2);
    expect(skill.getLastSession()?.id).toBe('s2');
    expect(skill.getLastSession()?.notes).toBe('Lungo veloce');
    expect(skill.getLastSessionDate()).toBe(new Date(d2).toLocaleDateString());

    const serialized = skill.serialize();
    expect(serialized['sessions']['s2'].rpe).toBe(7);
    expect(serialized['sessions']['s1'].rpe).toBeUndefined();
  });

  it('should handle empty sessions list gracefully', () => {
    const skill = new TrainingSkillModel({ name: 'Double Unders' }).setKey('du');
    expect(skill.getLastSession()).toBeNull();
    expect(skill.getLastSessionDate()).toBe('');
  });
});

