import { expect, it } from 'vitest';
import { CHECK_EVERY, shouldCheck, type TransferReview } from './transferReview';

const now = Date.parse('2026-10-06T16:00:00Z');
const termStart = '2026-09-01';
const review = (patch: Partial<TransferReview> = {}): TransferReview => ({
	confirmed: null,
	confirmedAt: null,
	checkedAt: null,
	...patch
});

it('checks a student who never confirmed, at most once a day', () => {
	expect(shouldCheck(review(), null, termStart, now)).toBe(true);
	expect(shouldCheck(review({ checkedAt: now - CHECK_EVERY + 1 }), null, termStart, now)).toBe(
		false
	);
	expect(shouldCheck(review({ checkedAt: now - CHECK_EVERY }), null, termStart, now)).toBe(true);
});

it('stops for the rest of the term after a confirmation on this device', () => {
	const confirmedAt = Date.parse('2026-09-20T12:00:00Z');
	expect(shouldCheck(review({ confirmedAt, checkedAt: confirmedAt }), null, termStart, now)).toBe(
		false
	);
	expect(
		shouldCheck(
			review({ confirmedAt, checkedAt: confirmedAt }),
			null,
			'2027-01-12',
			Date.parse('2027-01-20T12:00:00Z')
		)
	).toBe(true);
});

it('stops for the rest of the term after a confirmation the server recorded', () => {
	expect(shouldCheck(review(), '2026-09-15T14:00:00Z', termStart, now)).toBe(false);
	expect(shouldCheck(review(), '2026-04-15T14:00:00Z', termStart, now)).toBe(true);
});

it('does not check between terms or without a term start after a confirmation', () => {
	expect(shouldCheck(review(), '2026-04-15T14:00:00Z', null, now)).toBe(false);
	expect(shouldCheck(review({ confirmedAt: now - 1 }), null, undefined, now)).toBe(false);
});
