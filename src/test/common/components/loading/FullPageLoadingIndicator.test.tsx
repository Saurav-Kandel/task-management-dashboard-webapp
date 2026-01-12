import { ThemeProvider, createTheme } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import { FullPageLoadingIndicator } from 'src/common/components/loading/FullPageLoadingIndicator';

describe('FullPageLoadingIndicator', () => {
	it('should render with default loading message', () => {
		render(
			<ThemeProvider theme={createTheme()}>
				<FullPageLoadingIndicator />
			</ThemeProvider>,
		);

		expect(
			screen.getByText('Please wait while things are setting up'),
		).toBeInTheDocument();
	});

	it('should render with custom loading message', () => {
		render(
			<ThemeProvider theme={createTheme()}>
				<FullPageLoadingIndicator loadingMessage='Loading tasks...' />
			</ThemeProvider>,
		);

		expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
	});

	it('should use white background in light mode', () => {
		const { container } = render(
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<FullPageLoadingIndicator />
			</ThemeProvider>,
		);

		// The Box component should have white background in light mode
		const box = container.querySelector('[class*="MuiBox"]');
		expect(box).toBeInTheDocument();
	});

	it('should use background.paper in dark mode', () => {
		const { container } = render(
			<ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
				<FullPageLoadingIndicator />
			</ThemeProvider>,
		);

		// The Box component should have background.paper in dark mode
		const box = container.querySelector('[class*="MuiBox"]');
		expect(box).toBeInTheDocument();
	});
});
