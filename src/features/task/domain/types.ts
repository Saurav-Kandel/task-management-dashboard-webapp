export type TaskStatus = 'todo' | 'in-progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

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
	loadTasks: () => void;
}

export interface TaskFormData {
	title: string;
	description: string;
	dueDate: string;
	status: TaskStatus;
	priority: TaskPriority;
}

export interface TaskFormProps {
	onClose: () => void;
}
