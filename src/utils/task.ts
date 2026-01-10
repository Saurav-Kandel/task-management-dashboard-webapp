import type {
	Task,
	TaskStatus,
	TaskPriority,
	SortOption,
	SortOrder,
} from 'src/features/task/domain/types';

export const generateTaskId = (): string => {
	return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const getDefaultDueDate = (daysAfter: number = 7): string => {
	const date = new Date();
	date.setDate(date.getDate() + daysAfter);
	date.setHours(0, 0, 0, 0);
	return date.toISOString();
};

export const sortTasks = (
	tasks: Task[],
	sortBy: SortOption,
	sortOrder: SortOrder = 'asc',
): Task[] => {
	const sorted = [...tasks];
	const multiplier = sortOrder === 'asc' ? 1 : -1;

	switch (sortBy) {
		case 'dueDate':
			return sorted.sort(
				(a, b) =>
					(new Date(a.dueDate).getTime() -
						new Date(b.dueDate).getTime()) *
					multiplier,
			);
		case 'priority': {
			const priorityOrder: Record<TaskPriority, number> = {
				critical: 4,
				high: 3,
				medium: 2,
				low: 1,
			};
			return sorted.sort(
				(a, b) =>
					(priorityOrder[b.priority] - priorityOrder[a.priority]) *
					multiplier,
			);
		}
		case 'createdAt':
			return sorted.sort(
				(a, b) =>
					(new Date(b.createdAt).getTime() -
						new Date(a.createdAt).getTime()) *
					multiplier,
			);
		default:
			return sorted;
	}
};

export const filterTasksByStatus = (
	tasks: Task[],
	statuses: TaskStatus[],
): Task[] => {
	if (statuses.length === 0) return tasks;
	return tasks.filter((task) => statuses.includes(task.status));
};

export const searchTasks = (tasks: Task[], query: string): Task[] => {
	if (!query.trim()) return tasks;
	const lowerQuery = query.toLowerCase();
	return tasks.filter(
		(task) =>
			task.title.toLowerCase().includes(lowerQuery) ||
			task.description.toLowerCase().includes(lowerQuery),
	);
};
