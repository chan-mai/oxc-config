import type { DummyRuleMap, OxlintConfig } from 'oxlint';

export function overrideConfig(files: string[], rules: DummyRuleMap): OxlintConfig {
	return {
		overrides: [
			{
				files,
				rules,
			},
		],
	};
}

export function defaultExportOffConfig(files: string[], rules: DummyRuleMap = {}): OxlintConfig {
	return overrideConfig(files, {
		'import/no-default-export': 'off',
		...rules,
	});
}
