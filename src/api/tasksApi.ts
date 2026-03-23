import axios, { AxiosError } from 'axios';

export interface RemoteTask {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface RemoteTasksResponse {
  todos: RemoteTask[];
  total: number;
  skip: number;
  limit: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchRemoteTasks = async (): Promise<RemoteTask[]> => {
  try {
    const response = await apiClient.get<RemoteTasksResponse>('/todos?limit=100');
    return response.data.todos;
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new ApiError(error.message, error.response?.status);
    }
    throw new ApiError('Error desconocido al obtener tareas');
  }
};
