import { ThemeProvider, createTheme } from '@mui/material';

import { FullPageLoadingIndicator } from './FullPageLoadingIndicator';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof FullPageLoadingIndicator> = {
	title: 'Common/FullPageLoadingIndicator',
	component: FullPageLoadingIndicator,
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'light' } })}>
				<div
					style={{
						width: '100%',
						height: '500px',
						position: 'relative',
					}}
				>
					<Story />
				</div>
			</ThemeProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof FullPageLoadingIndicator>;

export const Default: Story = {
	args: {
		loadingMessage: 'Please wait while things are setting up',
	},
};

export const DarkMode: Story = {
	decorators: [
		(Story) => (
			<ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
				<div
					style={{
						width: '100%',
						height: '500px',
						position: 'relative',
					}}
				>
					<Story />
				</div>
			</ThemeProvider>
		),
	],
	args: {
		loadingMessage: 'Please wait while things are setting up',
	},
};
