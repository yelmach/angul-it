import { Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-image-selection',
  imports: [],
  templateUrl: './image-selection.html',
  styleUrl: './image-selection.scss',
})
export class ImageSelection {
  data = input.required<any[]>();
  control = input.required<FormControl>();

  toggle(id: string) {
    const current = (this.control().value as string[]) || [];
    const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];

    this.control().setValue(updated);
    this.control().markAsTouched();
  }

  isSelected(id: string): boolean {
    const current = this.control().value as string[];
    return current ? current.includes(id) : false;
  }

  get hasError(): boolean {
    const ctrl = this.control();
    return ctrl.invalid && ctrl.touched;
  }

  get errorMessage(): string {
    return 'Please select at least one image';
  }
}
