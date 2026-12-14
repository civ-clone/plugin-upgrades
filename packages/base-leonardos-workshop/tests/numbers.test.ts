import {
  LEONARDOS_WORKSHOP_COST,
  LEONARDOS_WORKSHOP_OBSOLETED_BY,
  LEONARDOS_WORKSHOP_REQUIRES,
} from '../numbers';
import {
  advanceType,
  wonderRows,
} from '@civ-clone/civ2-wonder/lib/wonderTable';
import { LeonardosWorkshop } from '@civ-clone/civ2-wonder/Wonders';
import { expect } from 'chai';

describe('Leonardo’s Workshop’s numbers', (): void => {
  it('are Civilization II’s, from its RULES.TXT row as civ2-wonder holds it', (): void => {
    const [, [cost, prerequisite, expiresWith]] = wonderRows.find(
      ([WonderType]) => WonderType === LeonardosWorkshop
    )!;

    expect(LEONARDOS_WORKSHOP_COST).to.equal(cost * 10);
    expect(LEONARDOS_WORKSHOP_REQUIRES).to.equal(advanceType(prerequisite));
    expect(LEONARDOS_WORKSHOP_OBSOLETED_BY).to.equal(advanceType(expiresWith));
  });
});
