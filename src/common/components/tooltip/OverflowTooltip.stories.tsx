import { Typography, Box } from '@mui/material';

import { OverflowTooltip } from './OverflowTooltip';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof OverflowTooltip> = {
	title: 'Common/OverflowTooltip',
	component: OverflowTooltip,
};

export default meta;
type Story = StoryObj<typeof OverflowTooltip>;

export const WithOverflow: Story = {
	render: () => (
		<Box sx={{ width: '200px', border: '1px solid #ccc', p: 2 }}>
			<OverflowTooltip text='This is a very long text that will overflow'>
				<Typography
					noWrap
					sx={{
						overflow: 'hidden',
						textOverflow: 'ellipsis',
						width: '100%',
					}}
				>
					This is a very long text that will overflow
				</Typography>
			</OverflowTooltip>
		</Box>
	),
};

export const WithoutOverflow: Story = {
	render: () => (
		<Box sx={{ width: '500px', border: '1px solid #ccc', p: 2 }}>
			<OverflowTooltip text='Short text'>
				<Typography
					noWrap
					sx={{
						overflow: 'hidden',
						textOverflow: 'ellipsis',
						width: '100%',
					}}
				>
					Short text
				</Typography>
			</OverflowTooltip>
		</Box>
	),
};

export const WithButton: Story = {
	render: () => (
		<Box sx={{ width: '150px', border: '1px solid #ccc', p: 2 }}>
			<OverflowTooltip text='Very Long Button Text That Overflows'>
				<button
					style={{
						width: '100%',
						overflow: 'hidden',
						textOverflow: 'ellipsis',
						whiteSpace: 'nowrap',
					}}
				>
					Button With Text That Overflows
				</button>
			</OverflowTooltip>
		</Box>
	),
};
