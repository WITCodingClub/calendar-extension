import { unique } from './options';
import type { PlanCourse, RegisteredCourse } from './types';

export type CourseChange = { code: string; add: string[]; drop: string[] };
export type Standing = 'registered' | 'changed' | 'new';

export function registrationKey(registered: RegisteredCourse[]) {
	return registered
		.flatMap((course) => course.crns)
		.sort()
		.join(',');
}

export function fitsRegistration(registered: RegisteredCourse[], key: unknown) {
	return !registered.length || key === registrationKey(registered);
}

export function changesFrom(registered: RegisteredCourse[], courses: PlanCourse[]): CourseChange[] {
	const codes = unique([...registered, ...courses].map((course) => course.code));
	return codes.flatMap((code) => {
		const before = registered.find((course) => course.code === code)?.crns ?? [];
		const after = courses.find((course) => course.code === code)?.crns ?? [];
		const add = after.filter((crn) => !before.includes(crn));
		const drop = before.filter((crn) => !after.includes(crn));
		return add.length || drop.length ? [{ code, add, drop }] : [];
	});
}

export function standingOf(
	code: string,
	registered: RegisteredCourse[],
	changes: CourseChange[]
): Standing {
	if (!registered.some((course) => course.code === code)) return 'new';
	return changes.some((change) => change.code === code) ? 'changed' : 'registered';
}
