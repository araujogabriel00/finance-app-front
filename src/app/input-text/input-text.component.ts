import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input-text',
  standalone: true,
  imports: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputTextComponent),
      multi: true,
    },
  ],
  templateUrl: './input-text.component.html',
  styleUrl: './input-text.component.css',
})
export class InputTextComponent implements ControlValueAccessor {
  @Input() title!: string;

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
    //this.checkLength(event);
    let text = String(event.target.value);
    this.value = text;
    this.onChanges(text);
    this.onTouched();
  }

  /* checkLength(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.value.length > 7) {
      input.value = input.value.slice(0, 7); // Limit to 10 digits
    }
  } */
}
