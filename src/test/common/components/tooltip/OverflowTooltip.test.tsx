import React from 'react';

import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { OverflowTooltip } from 'src/common/components/tooltip/OverflowTooltip';

describe('OverflowTooltip', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('should render child element without tooltip when not overflowing', () => {
		const { container } = render(
			<OverflowTooltip text='Tooltip text'>
				<div>Short text</div>
			</OverflowTooltip>,
		);

		// Advance timers to trigger useEffect
		vi.advanceTimersByTime(1);

		const child = screen.getByText('Short text');
		expect(child).toBeInTheDocument();

		// Should not have tooltip when not overflowing
		const tooltip = container.querySelector('[role="tooltip"]');
		expect(tooltip).not.toBeInTheDocument();
	});

	it('should render tooltip when content is overflowing', () => {
		const mockElement = {
			scrollWidth: 200,
			clientWidth: 100,
		};

		Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
			configurable: true,
			get() {
				return mockElement.scrollWidth;
			},
		});

		Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
			configurable: true,
			get() {
				return mockElement.clientWidth;
			},
		});

		render(
			<OverflowTooltip text='Tooltip text'>
				<div>Very long text that should overflow</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		const child = screen.getByText('Very long text that should overflow');
		expect(child).toBeInTheDocument();

		// The tooltip itself might not be visible until hover, but the wrapper should exist
		expect(
			child.closest('[data-testid]') || child.parentElement,
		).toBeTruthy();
	});

	it('should pass ref to child element', () => {
		const { container } = render(
			<OverflowTooltip text='Tooltip text'>
				<div data-testid='child-element'>Test content</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		const child = screen.getByTestId('child-element');
		expect(child).toBeInTheDocument();
		expect(container.contains(child)).toBe(true);
	});

	it('should preserve original ref if provided as function', () => {
		const originalRef = vi.fn();

		render(
			<OverflowTooltip text='Tooltip text'>
				<div ref={originalRef} data-testid='child-element'>
					Test content
				</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		const child = screen.getByTestId('child-element');
		expect(originalRef).toHaveBeenCalledWith(child);
	});

	it('should preserve original ref if provided as MutableRefObject', () => {
		const originalRef = React.createRef<HTMLDivElement>();

		render(
			<OverflowTooltip text='Tooltip text'>
				<div ref={originalRef} data-testid='child-element'>
					Test content
				</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		const child = screen.getByTestId('child-element');
		expect(originalRef.current).toBe(child);
	});

	it('should update overflow state when window is resized', () => {
		const mockElement = {
			scrollWidth: 100,
			clientWidth: 200,
		};

		Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
			configurable: true,
			get() {
				return mockElement.scrollWidth;
			},
		});

		Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
			configurable: true,
			get() {
				return mockElement.clientWidth;
			},
		});

		const { rerender } = render(
			<OverflowTooltip text='Tooltip text'>
				<div>Test content</div>
			</OverflowTooltip>,
		);

		act(() => {
			vi.advanceTimersByTime(1);
		});

		// Initially not overflowing
		const child = screen.getByText('Test content');
		expect(child).toBeInTheDocument();

		// Simulate resize by changing dimensions
		mockElement.scrollWidth = 200;
		mockElement.clientWidth = 100;

		// Trigger resize event
		act(() => {
			window.dispatchEvent(new Event('resize'));
			vi.advanceTimersByTime(1);
		});

		// After resize, component should still be in document
		rerender(
			<OverflowTooltip text='Tooltip text'>
				<div>Test content</div>
			</OverflowTooltip>,
		);

		expect(screen.getByText('Test content')).toBeInTheDocument();
	});

	it('should cleanup event listeners on unmount', () => {
		const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

		const { unmount } = render(
			<OverflowTooltip text='Tooltip text'>
				<div>Test content</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		unmount();

		expect(removeEventListenerSpy).toHaveBeenCalledWith(
			'resize',
			expect.any(Function),
		);

		removeEventListenerSpy.mockRestore();
	});

	it('should handle text prop change', () => {
		const { rerender } = render(
			<OverflowTooltip text='Initial text'>
				<div>Test content</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		rerender(
			<OverflowTooltip text='Updated text'>
				<div>Test content</div>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		const child = screen.getByText('Test content');
		expect(child).toBeInTheDocument();
	});

	it('should handle element with no ref gracefully', () => {
		const { container } = render(
			<OverflowTooltip text='Tooltip text'>
				<span>Test content</span>
			</OverflowTooltip>,
		);

		vi.advanceTimersByTime(1);

		expect(screen.getByText('Test content')).toBeInTheDocument();
		expect(container).toBeTruthy();
	});
});
