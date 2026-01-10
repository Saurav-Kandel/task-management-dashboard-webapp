/// <reference types="vitest/config" />

import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

export default defineConfig({
	resolve: {
		alias: {
			src: path.resolve(__dirname, 'src'),
		},
	},

	plugins: [
		react(),
		checker({
			eslint: {
				lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
			},
			overlay: {
				initialIsOpen: false,
			},
			typescript: true,
		}),
	],

	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: './src/test/index.ts',
		testTimeout: 2000,
		css: false,
		include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'html'],
			reportsDirectory: './coverage',
		},
	},
});
