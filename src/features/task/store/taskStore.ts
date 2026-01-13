import { create } from 'zustand';

import { STORAGE_KEYS } from 'src/constants/task';
import type {
	Task,
	TaskFormData,
	TaskStore,
} from 'src/features/task/domain/types';
import { localStorage } from 'src/utils/storage';
import { generateTaskId } from 'src/utils/task';

const loadTasksFromStorage = (): Task[] => {
	return localStorage.get<Task[]>(STORAGE_KEYS.TASKS) || [];
};

const saveTasksToStorage = (tasks: Task[]): void => {
	localStorage.set(STORAGE_KEYS.TASKS, tasks);
};

export const useTaskStore = create<TaskStore>((set) => ({
	tasks: [],

	loadTasks: () => {
		const tasks = loadTasksFromStorage();
		set({ tasks });
	},

	addTask: (formData: TaskFormData) => {
		const now = new Date().toISOString();
		const newTask: Task = {
			id: generateTaskId(),
			title: formData.title,
			description: formData.description,
			dueDate: formData.dueDate,
			status: formData.status,
			priority: formData.priority,
			createdAt: now,
			updatedAt: now,
		};

		set((state) => {
			const updatedTasks = [...state.tasks, newTask];
			saveTasksToStorage(updatedTasks);
			return { tasks: updatedTasks };
		});
	},

	updateTask: (id: string, formData: TaskFormData) => {
		set((state) => {
			const updatedTasks = state.tasks.map((task) => {
				if (task.id === id) {
					return {
						...task,
						title: formData.title,
						description: formData.description,
						dueDate: formData.dueDate,
						status: formData.status,
						priority: formData.priority,
						updatedAt: new Date().toISOString(),
					};
				}
				return task;
			});
			saveTasksToStorage(updatedTasks);
			return { tasks: updatedTasks };
		});
	},

	deleteTask: (id: string) => {
		set((state) => {
			const updatedTasks = state.tasks.filter((task) => task.id !== id);
			saveTasksToStorage(updatedTasks);
			return { tasks: updatedTasks };
		});
	},

	deleteAllTasks: () => {
		set({ tasks: [] });
		saveTasksToStorage([]);
	},
}));
