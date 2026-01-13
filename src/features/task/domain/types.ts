export type TaskStatus = 'todo' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type SortOption = 'dueDate' | 'priority' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface Task {
	id: string;
	title: string;
	description: string;
	status: TaskStatus;
	priority: TaskPriority;
	dueDate: string;
	createdAt: string;
	updatedAt: string;
}

export interface TaskStore {
	tasks: Task[];
	addTask: (formData: TaskFormData) => void;
	updateTask: (id: string, formData: TaskFormData) => void;
	deleteTask: (id: string) => void;
	deleteAllTasks: () => void;
	loadTasks: () => void;
}

export interface TaskFormData {
	title: string;
	description: string;
	dueDate: string;
	status: TaskStatus;
	priority: TaskPriority;
}

export interface FilterState {
	statuses: TaskStatus[];
	sortBy: SortOption;
	sortOrder: SortOrder;
	searchQuery: string;
}

export interface TaskCardProps {
	task: Task;
}

export interface TaskFormProps {
	onClose: () => void;
	initialData?: TaskFormData;
	taskId?: string;
}
