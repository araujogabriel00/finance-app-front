import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-add-amount',
  standalone: true,
  imports: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AddAmountComponent),
      multi: true,
    },
  ],
  templateUrl: './add-amount.component.html',
  styleUrl: './add-amount.component.css',
})
export class AddAmountComponent implements ControlValueAccessor {
  @Input() title!: string;

  value!: number;

  onChanges = (value: number) => {};

  onTouched = () => {};

  writeValue(value: number): void {
    this.value = value;
  }
  registerOnChange(fn: any): void {
    this.onChanges = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onInput(event: any) {
    this.checkLength(event);
    let num = Number(event.target.value);
    this.value = num;
    this.onChanges(num);
    this.onTouched();
  }

  checkLength(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.value.length > 7) {
      input.value = input.value.slice(0, 7); // Limit to 10 digits
    }
  }
}
