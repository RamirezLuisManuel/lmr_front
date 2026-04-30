import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, CreateUser, UpdateUser } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly API_URL = `${environment.apiUrl}/api/users`;

  constructor(private http: HttpClient) { }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.API_URL);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}`);
  }

  createUser(user: CreateUser): Observable<User> {
    return this.http.post<User>(this.API_URL, user);
  }

  updateUser(id: number, data: Partial<UpdateUser>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/${id}`, data);
  }

  deleteUser(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.API_URL}/${id}`);
  }

  //Obtiene la lista de usernames existentes.
  getExistingUsernames(extraUsername?: string): Observable<string[]> {
    return this.getUsers().pipe(
      map(users => {
        const list = users.map(u => u.username);
        // Agregar el username del usuario logueado si se proporcionó
        if (extraUsername && !list.includes(extraUsername)) {
          list.push(extraUsername);
        }
        return list;
      })
    );
  }
}
