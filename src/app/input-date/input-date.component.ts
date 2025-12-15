import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input-date',
  standalone: true,
  imports: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputDateComponent),
      multi: true,
    },
  ],
  templateUrl: './input-date.component.html',
  styleUrl: './input-date.component.css',
})
export class InputDateComponent implements ControlValueAccessor {
  @Input() title!: string;
  @Input() placeholder: string = 'DD/MM/YYYY';

  value!: string;

  onChanges = (value: string) => {};

  onTouched = () => {};

  writeValue(value: string): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChanges = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onInput(event: any) {
    let text = String(event.target.value);
    this.value = text;
    this.onChanges(text);
    this.onTouched();
  }
}
