import { AbstractControl, ValidationErrors, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, switchMap, first } from 'rxjs/operators';

// Valida que no haya dos o más espacios consecutivos.
export function noDoubleSpaces(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const hasDoubleSpaces = /  +/.test(control.value);
    return hasDoubleSpaces ? { doubleSpaces: true } : null;
  };
}

// Valida que el valor no empiece ni termine con espacios en blanco.
export function noLeadingTrailingSpaces(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const hasLeadingTrailing = control.value !== control.value.trim();
    return hasLeadingTrailing ? { leadingTrailingSpaces: true } : null;
  };
}

// Valida que el campo no contenga solo espacios en blanco.
export function noWhitespaceOnly(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const isOnlyWhitespace = control.value.trim().length === 0;
    return isOnlyWhitespace ? { whitespace: true } : null;
  };
}

// Valida que el valor solo contenga letras (incluye acentos, ñ, ü) y espacios simples.
export function onlyLettersAndSpaces(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    // Permite letras latinas, letras con acentos, ñ, ü y un espacio entre palabras
    const valid = /^[a-zA-ZáéíóúÁÉÍÓÚàèìòùÀÈÌÒÙäëïöüÄËÏÖÜñÑ]+([ ][a-zA-ZáéíóúÁÉÍÓÚàèìòùÀÈÌÒÙäëïöüÄËÏÖÜñÑ]+)*$/.test(control.value.trim());
    return valid ? null : { onlyLetters: true };
  };
}

// Valida que el valor no contenga caracteres utilizados en inyecciones:
// < > { } [ ] ( ) | ; & " ' \ / = + * # @ $ % ^ ` ~
export function noInjectionChars(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    // Bloquea caracteres usados en SQL injection, XSS, y command injection
    const dangerousChars = /[<>{}\[\]()|;&"'\\\/=+*#@$%^`~]/;
    const hasDangerous = dangerousChars.test(control.value);
    return hasDangerous ? { injection: true } : null;
  };
}

// Validador asíncrono que verifica si un username ya existe en la lista de usuarios.
export function usernameExistsValidator(
  getUsernames: () => Observable<string[]>
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value || control.value.trim().length < 3) {
      return of(null);
    }

    return of(control.value).pipe(
      debounceTime(400),
      switchMap(value =>
        getUsernames().pipe(
          map(usernames => {
            const exists = usernames
              .map(u => u.toLowerCase())
              .includes(value.toLowerCase().trim());
            return exists ? { usernameExists: true } : null;
          }),
          catchError(() => of(null))
        )
      ),
      first()
    );
  };
}
