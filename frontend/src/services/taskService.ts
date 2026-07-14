import api from './api';

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: 'low' | 'medium' | 'high';
  status?: 'todo' | 'in-progress' | 'done';
  attachment?: File | null;
}

export const getTasks = async () => {
  const res = await api.get('/tasks');
  return res.data;
};

export const createTask = async (data: CreateTaskInput) => {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      if (v instanceof File) form.append(k, v);
      else form.append(k, String(v));
    }
  });
  const res = await api.post('/tasks', form, { headers: { 'Content-Type': undefined as unknown as string } });
  return res.data;
};

export const updateTask = async (id: string, data: Partial<CreateTaskInput>) => {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      if (v instanceof File) form.append(k, v);
      else form.append(k, String(v));
    }
  });
  const res = await api.put(`/tasks/${id}`, form, { headers: { 'Content-Type': undefined as unknown as string } });
  return res.data;
};

export const deleteTask = async (id: string) => {
  const res = await api.delete(`/tasks/${id}`);
  return res.data;
};

export default { getTasks, createTask, updateTask, deleteTask };
