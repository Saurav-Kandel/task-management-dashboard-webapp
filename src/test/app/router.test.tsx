import { describe, it, expect } from 'vitest';

describe('router', () => {
	it('should lazy load StatsPage', async () => {
		const lazyImport = async () => {
			const module = await import('src/features/stats/pages/StatsPage');
			return { default: module.StatsPage };
		};

		const result = await lazyImport();
		expect(result.default).toBeDefined();
	});

	it('should create router', async () => {
		const routerModule = await import('src/app/router');
		expect(routerModule.router).toBeDefined();
	});
});
