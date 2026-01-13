import { Component, type ErrorInfo, type ReactNode } from 'react';

import { Box, Typography } from '@mui/material';

interface Props {
	children: ReactNode;
}

interface State {
	hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false };
	}

	static getDerivedStateFromError(): State {
		return { hasError: true };
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error('ErrorBoundary caught an error:', error, errorInfo);
	}

	render() {
		if (this.state.hasError) {
			return (
				<Box
					sx={{
						minHeight: '100vh',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						p: 3,
					}}
				>
					<Typography variant='h6' color='error'>
						Something went wrong. Please refresh the page.
					</Typography>
				</Box>
			);
		}

		return this.props.children;
	}
}
