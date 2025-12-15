import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class DateValidators {
  /**
   * Validator para verificar se uma data está preenchida
   */
  static required(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value || value === '' || value === null) {
        return { dateRequired: true };
      }

      return null;
    };
  }

  /**
   * Validator para verificar se a data é válida
   */
  static validDate(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) {
        return null; // Use em conjunto com required()
      }

      const date = new Date(value);

      if (isNaN(date.getTime())) {
        return { invalidDate: true };
      }

      return null;
    };
  }

  /**
   * Validator para verificar se a data não é futura
   */
  static notFuture(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) {
        return null;
      }

      const inputDate = new Date(value);
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      if (inputDate > today) {
        return { futureDate: true };
      }

      return null;
    };
  }

  /**
   * Validator para verificar se a data não é muito antiga
   * @param years Número de anos permitidos no passado
   */
  static notTooOld(years: number = 10): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) {
        return null;
      }

      const inputDate = new Date(value);
      const oldestAllowed = new Date();
      oldestAllowed.setFullYear(oldestAllowed.getFullYear() - years);

      if (inputDate < oldestAllowed) {
        return { dateTooOld: { years } };
      }

      return null;
    };
  }
}
