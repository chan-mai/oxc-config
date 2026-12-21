import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import type { OxlintConfig } from 'oxlint';

export type VizePreset = 'all' | 'ecosystem' | 'essential' | 'general-recommended' | 'happy-path' | 'incremental' | 'nuxt' | 'opinionated';

export type VizePresetInput = VizePreset | readonly VizePreset[];

interface VizeModule {
	createVizeLintConfig(options: { preset: VizePresetInput }): OxlintConfig;
}

// Nuxtがファイル名からコンポーネント名を決めるファイル
export const vizeNuxtFiles = ['**/app/pages/**/*.vue', '**/app/layouts/**/*.vue', '**/app/app.vue', '**/app/error.vue'];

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

export function vizeConfig(preset: VizePresetInput): OxlintConfig {
	return loadVize().createVizeLintConfig({ preset });
}

export function vizeNuxtConfig(): OxlintConfig {
	return {
		overrides: [
			{
				files: vizeNuxtFiles,
				rules: {
					'vize/vue/multi-word-component-names': 'off',
				},
			},
		],
	};
}
