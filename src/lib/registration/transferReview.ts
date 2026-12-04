import { environmentKey, localArea } from './storage';

export const REVIEW_KEY = 'transferCreditReview';

export type TransferReview = {
	confirmed: string | null;
	confirmedAt: number | null;
	checkedAt: number | null;
};

const EMPTY: TransferReview = { confirmed: null, confirmedAt: null, checkedAt: null };

export async function readReview(): Promise<TransferReview> {
	try {
		const area = localArea();
		if (!area) return EMPTY;
		const { key } = await environmentKey(REVIEW_KEY);
		const stored = (await area.get(key))[key] as Record<string, unknown> | undefined;
		if (!stored || typeof stored !== 'object') return EMPTY;
		const time = (value: unknown) => (typeof value === 'number' ? value : null);
		return {
			confirmed: typeof stored.confirmed === 'string' ? stored.confirmed : null,
			confirmedAt: time(stored.confirmedAt),
			checkedAt: time(stored.checkedAt)
		};
	} catch (error) {
		console.error('Failed to read the transfer credit review', error);
		return EMPTY;
	}
}

export async function writeReview(review: TransferReview): Promise<void> {
	try {
		const area = localArea();
		if (!area) return;
		const { key } = await environmentKey(REVIEW_KEY);
		await area.set({ [key]: review });
	} catch (error) {
		console.error('Failed to save the transfer credit review', error);
	}
}

export const CHECK_EVERY = 24 * 60 * 60 * 1000;

export function shouldCheck(
	review: TransferReview,
	serverConfirmedAt: string | null | undefined,
	termStart: string | null | undefined,
	now: number
) {
	const server = serverConfirmedAt ? Date.parse(serverConfirmedAt) : NaN;
	const confirmedAt = Math.max(review.confirmedAt ?? 0, Number.isNaN(server) ? 0 : server);
	if (confirmedAt) {
		const start = termStart ? Date.parse(termStart) : NaN;
		if (Number.isNaN(start) || confirmedAt >= start) return false;
	}
	return !review.checkedAt || now - review.checkedAt >= CHECK_EVERY;
}
