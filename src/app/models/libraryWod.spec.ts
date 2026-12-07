import { LibraryWodModel, LibraryWodResultModel } from './libraryWod';
import { UserModel } from './userModel';

describe('LibraryWodModel & LibraryWodResultModel', () => {
  it('should decode RTDB indexed objects into string arrays and serialize non-empty lists', () => {
    const wod = new LibraryWodModel({
      title: '  Fran  ',
      girl: true,
      scoreType: 'forTime',
      isCanonical: true,
      wod: { '0': '21-15-9', '1': 'Thrusters 43/30 kg', '2': 'Pull-ups' },
      force: {},
    }).setKey('girl-fran');

    expect(wod.key).toBe('girl-fran');
    expect(wod.title).toBe('Fran');
    expect(wod.wod).toEqual(['21-15-9', 'Thrusters 43/30 kg', 'Pull-ups']);
    expect(wod.force).toEqual([]);
    expect(wod.getScope()).toBe('canonical');
    expect(wod.isSyncableWithPr()).toBeTrue();
    expect(wod.getPrUnity()).toBe(' sec ');

    const serialized = wod.serialize();
    expect(serialized['wod']).toEqual({
      '0': '21-15-9',
      '1': 'Thrusters 43/30 kg',
      '2': 'Pull-ups',
    });
    expect(serialized['force']).toBeUndefined();
  });

  it('should determine PR syncability based on category flags and scoreType', () => {
    const freeGirl = new LibraryWodModel({ title: 'Cindy', girl: true, scoreType: 'free' });
    expect(freeGirl.isSyncableWithPr()).toBeFalse();

    const regularForTime = new LibraryWodModel({ title: 'Custom', scoreType: 'forTime' });
    expect(regularForTime.isSyncableWithPr()).toBeFalse();

    const weightBenchmark = new LibraryWodModel({ title: 'CrossFit Total', benchmark: true, scoreType: 'weight' });
    expect(weightBenchmark.isSyncableWithPr()).toBeTrue();
    expect(weightBenchmark.getPrUnity()).toBe(' Kg ');
  });

  it('should format and parse For Time results accurately', () => {
    expect(LibraryWodResultModel.parseTimeToSeconds(3, 45)).toBe(225);
    expect(LibraryWodResultModel.formatSeconds(225)).toBe('3:45');
    expect(LibraryWodResultModel.formatSeconds(185)).toBe('3:05');

    const res = new LibraryWodResultModel({
      wodKey: 'girl-fran',
      date: new Date('2026-12-07').getTime(),
      result: '3:05',
      numericValue: 185,
      scoreType: 'forTime',
      rpe: 9,
      scaled: false,
      syncedPrId: 12345,
    }).setId('r1');

    const serialized = res.serialize();
    expect(serialized['id']).toBe('r1');
    expect(serialized['numericValue']).toBe(185);
    expect(serialized['syncedPrId']).toBe(12345);
  });

  it('should expose superuser and admin helpers on UserModel', () => {
    const regular = new UserModel({ role: 'user' });
    const editor = new UserModel({ role: 'editor' });
    const superuser = new UserModel({ role: 'superuser' });

    expect(regular.isSuperuser()).toBeFalse();
    expect(regular.isAdmin()).toBeFalse();

    expect(editor.isSuperuser()).toBeFalse();
    expect(editor.isAdmin()).toBeTrue();

    expect(superuser.isSuperuser()).toBeTrue();
    expect(superuser.isAdmin()).toBeTrue();
  });
});
