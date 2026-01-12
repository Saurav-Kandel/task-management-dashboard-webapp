import React, { useRef, useState, useEffect } from 'react';

import { Tooltip } from '@mui/material';

import type { OverflowTooltipProps } from 'src/common/types/tooltipTypes';

export const OverflowTooltip: React.FC<OverflowTooltipProps> = ({
	text,
	children,
}) => {
	const elementRef = useRef<HTMLElement | null>(null);
	const [isOverflowing, setIsOverflowing] = useState(false);

	useEffect(() => {
		const checkOverflow = () => {
			if (elementRef.current) {
				setIsOverflowing(
					elementRef.current.scrollWidth >
						elementRef.current.clientWidth,
				);
			}
		};

		checkOverflow();
		const timeoutId = setTimeout(checkOverflow, 0);
		window.addEventListener('resize', checkOverflow);
		return () => {
			clearTimeout(timeoutId);
			window.removeEventListener('resize', checkOverflow);
		};
	}, [text]);

	const childWithRef = React.cloneElement(children, {
		ref: (node: HTMLElement | null) => {
			elementRef.current = node;
			// Preserve original ref if it exists
			const originalRef = (
				children.props as { ref?: React.Ref<HTMLElement> }
			)?.ref;
			if (typeof originalRef === 'function') {
				originalRef(node);
			} else if (originalRef) {
				(
					originalRef as React.MutableRefObject<HTMLElement | null>
				).current = node;
			}
		},
	} as React.HTMLAttributes<HTMLElement>);

	if (isOverflowing) {
		return (
			<Tooltip title={text} arrow placement='top-start'>
				{childWithRef}
			</Tooltip>
		);
	}

	return childWithRef;
};
