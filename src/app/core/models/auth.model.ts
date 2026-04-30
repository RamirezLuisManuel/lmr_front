//Respuesta del endpoint POST /api/auth/login
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
}

//Respuesta del endpoint POST /api/auth/refresh.
export interface RefreshResponse {
  acces_token: string;
  refresh_token: string;
}

//Perfil del usuario autenticado (GET /api/auth/me)
export interface UserProfile {
  id: number;
  name: string;
  lastname: string;
  username: string;
  hash?: string;
  created_at?: string;
}
