import type { TaskStatus, TaskPriority } from 'src/features/task/domain/types';

export const TASK_STATUSES: TaskStatus[] = ['todo', 'in-progress', 'completed'];

export const TASK_PRIORITIES: TaskPriority[] = [
	'low',
	'medium',
	'high',
	'critical',
];

export const DEFAULT_DUE_AFTER_DAYS = 7;

export const DEFAULT_STATUS: TaskStatus = 'todo';

export const DEFAULT_PRIORITY: TaskPriority = 'medium';

export const STORAGE_KEYS = {
	TASKS: 'task-management-tasks',
	FILTER_STATE: 'task-management-filter-state',
	USER_NAME: 'userName',
} as const;
