import { defaultExportOffConfig } from './config.js';

import type { OxlintConfig } from 'oxlint';

// wranglerのmain既定
export const workersDefaultEntryFiles = ['**/src/index.{ts,js}'];

export function workersConfig(entry: string[]): OxlintConfig {
	return defaultExportOffConfig(entry);
}
