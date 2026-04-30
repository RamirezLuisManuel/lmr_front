import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface AppError {
  message: string;
  type: 'error' | 'warning' | 'info' | 'success';
}

@Injectable({
  providedIn: 'root'
})
export class ErrorService {

  private errorSubject = new Subject<AppError>();
  public errors$ = this.errorSubject.asObservable();

  handleError(error: any): string {
    let message = 'Ha ocurrido un error inesperado';

    // NestJS puede devolver el mensaje en distintas propiedades según el tipo de excepción
    const body = error?.error;

    if (body) {
      if (typeof body === 'string') {
        // Respuesta de texto plano
        message = body;
      } else if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        // ValidationPipe devuelve un array de strings
        message = body.message.join(', ');
      } else if (typeof body.error === 'string') {
        message = body.error;
      }
    } else if (error?.message) {
      message = error.message;
    }

    // Sobrescribir con mensajes específicos por código HTTP cuando sea apropiado
    if (error?.status) {
      switch (error.status) {
        case 0:
          message = 'No se pudo conectar con el servidor. Verifique su conexión.';
          break;
        case 400:
          // Mantener el mensaje del servidor.
          break;
        case 401:
          message = 'Sesión expirada o credenciales inválidas.';
          break;
        case 403:
          message = 'No tiene permisos para realizar esta acción.';
          break;
        case 404:
          // Mantener el mensaje del servidor si existe, sino genérico
          if (!body?.message && !body?.error) {
            message = 'El recurso solicitado no fue encontrado.';
          }
          break;
        case 409:
          // Mantener el mensaje exacto del servidor.
          break;
        case 422:
          message = 'Los datos enviados no son válidos.';
          break;
        case 500:
          // Siempre mostrar mensaje genérico para evitar filtrar detalles internos del backend.
          message = 'Error interno del servidor. Intente más tarde.';
          break;
        case 503:
          message = 'El servicio no está disponible temporalmente. Intente más tarde.';
          break;
      }
    }

    this.errorSubject.next({ message, type: 'error' });
    return message;
  }

  showSuccess(message: string): void {
    this.errorSubject.next({ message, type: 'success' });
  }

  showWarning(message: string): void {
    this.errorSubject.next({ message, type: 'warning' });
  }

  showInfo(message: string): void {
    this.errorSubject.next({ message, type: 'info' });
  }
}
