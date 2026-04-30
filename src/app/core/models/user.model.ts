//Representación completa de un usuario devuelta por la API
export interface User {
  id: number;
  name: string;
  lastname: string;
  username: string;
  hash?: string;
  created_at?: string;
}

//DTO para crear un nuevo usuario (POST /api/users)
export interface CreateUser {
  name: string;
  lastname: string;
  username: string;
  password: string;
}

//DTO para actualizar un usuario existente (PUT /api/users/:id)
export interface UpdateUser {
  name: string;
  lastname: string;
  //Opcional: solo se envía si el usuario desea cambiar su contraseña
  password?: string;
}
