
//Representación completa de una tarea devuelta por la API
export interface Task {
  id: number;
  name: string;
  description: string;
  priority: boolean;
  user_id: number;
}

//DTO para crear una nueva tarea (POST /api/task)
export interface CreateTask {
  name: string;
  description: string;
  priority: boolean;
}

//DTO para actualizar una tarea existente (PUT /api/task/:id)
export interface UpdateTask {
  name: string;
  description?: string;
  priority?: boolean;
}
