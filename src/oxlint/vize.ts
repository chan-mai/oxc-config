import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { overrideConfig } from './config.js';

import type { OxlintConfig } from 'oxlint';
import type { VizeLintConfig, VizeLintConfigOptions, VizeLintPresetInput } from 'oxlint-plugin-vize';

type VizeModule = {
	createVizeLintConfig(options: VizeLintConfigOptions): VizeLintConfig;
};

// Nuxtがファイル名からコンポーネント名を決めるファイル
const vizeNuxtFiles = ['**/app/pages/**/*.vue', '**/app/layouts/**/*.vue', '**/app/app.vue', '**/app/error.vue'];

function loadVize(): VizeModule {
	let resolved: string;
	try {
		resolved = import.meta.resolve('oxlint-plugin-vize');
	} catch (error) {
		throw new Error('oxlint-plugin-vize is required when features.vize is enabled. Install oxlint-plugin-vize.', { cause: error });
	}
	const require = createRequire(import.meta.url);
	return require(fileURLToPath(resolved)) as VizeModule;
}

export function vizeConfigs(preset: VizeLintPresetInput, nuxt: boolean): OxlintConfig[] {
	const configs: OxlintConfig[] = [loadVize().createVizeLintConfig({ preset })];
	if (nuxt) {
		configs.push(
			overrideConfig(vizeNuxtFiles, {
				'vize/vue/multi-word-component-names': 'off',
			}),
		);
	}
	return configs;
}

export type { VizeLintPresetInput };
