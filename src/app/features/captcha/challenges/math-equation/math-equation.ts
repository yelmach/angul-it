import { Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
  selector: 'app-math-equation',
  imports: [ReactiveFormsModule],
  templateUrl: './math-equation.html',
  styleUrl: './math-equation.scss',
})
export class MathEquation {
  question = input.required<String>();
  control = input.required<FormControl>();

  submit = output<void>();

  get hasError(): boolean {
    const ctrl = this.control();
    return ctrl.invalid && ctrl.touched;
  }

  get errorMessage(): string {
    const ctrl = this.control();
    if (ctrl.hasError('required')) {
      return 'Answer is required';
    }
    if (ctrl.hasError('pattern')) {
      return 'Please enter a valid number';
    }
    return '';
  }
}
