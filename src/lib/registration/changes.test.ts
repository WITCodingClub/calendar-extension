import { expect, it } from 'vitest';
import { changesFrom, fitsRegistration, registrationKey, standingOf } from './changes';
import type { PlanCourse, RegisteredCourse } from './types';

const registered: RegisteredCourse[] = [
	{ code: 'COMP 3350', title: 'Algorithms', crns: ['20401', '20402'] },
	{ code: 'COMP 3450', title: 'Operating Systems', crns: ['20431'] }
];
const course = (code: string, crns: string[]): PlanCourse => ({ code, crns, fills: null });

it('finds no change when the plan matches the registration', () => {
	expect(
		changesFrom(registered, [
			course('COMP 3350', ['20402', '20401']),
			course('COMP 3450', ['20431'])
		])
	).toEqual([]);
});

it('lists a section swap, an added course and a dropped course', () => {
	const changes = changesFrom(registered, [
		course('COMP 3350', ['20403', '20402']),
		course('PHIL 2100', ['20610'])
	]);
	expect(changes).toEqual([
		{ code: 'COMP 3350', add: ['20403'], drop: ['20401'] },
		{ code: 'COMP 3450', add: [], drop: ['20431'] },
		{ code: 'PHIL 2100', add: ['20610'], drop: [] }
	]);
	expect(standingOf('COMP 3350', registered, changes)).toBe('changed');
	expect(standingOf('PHIL 2100', registered, changes)).toBe('new');
	expect(standingOf('COMP 3450', registered, [])).toBe('registered');
});

it('keeps a saved plan only when it was made on the same registration', () => {
	expect(registrationKey(registered)).toBe('20401,20402,20431');
	expect(fitsRegistration(registered, '20401,20402,20431')).toBe(true);
	expect(fitsRegistration(registered, undefined)).toBe(false);
	expect(fitsRegistration(registered, '20401,20402')).toBe(false);
	expect(fitsRegistration([], undefined)).toBe(true);
});
