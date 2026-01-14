/// <reference types="vitest/config" />

import path from 'path';

import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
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
		visualizer({
			filename: 'dist/stats.html',
			open: false,
			gzipSize: true,
		}),
	],

	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: './src/test/index.ts',
		testTimeout: 4000,
		css: false,
		include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],
		exclude: [
			'**/node_modules/**',
			'**/dist/**',
			'**/coverage/**',
			'**/*.stories.{js,jsx,ts,tsx}',
		],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'html'],
			reportsDirectory: './coverage',
			include: ['src/**/*.{js,jsx,ts,tsx}'],
			exclude: [
				'src/**/*.{test,spec}.{js,jsx,ts,tsx}',
				'src/**/*.stories.{js,jsx,ts,tsx}',
				'src/test/**',
				'src/main.tsx',
				'src/external-modules.d.ts',
			],
		},
	},
});
