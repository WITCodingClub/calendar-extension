import { EnvironmentManager, type Environment } from '../browser/environment';

export function localArea(): chrome.storage.StorageArea | undefined {
	try {
		return typeof chrome === 'undefined' ? undefined : chrome.storage?.local;
	} catch {
		return undefined;
	}
}

export async function environmentKey(base: string): Promise<{ key: string; env: Environment }> {
	const env = await EnvironmentManager.getCurrentEnvironment();
	return { key: `${base}:${env}`, env };
}
