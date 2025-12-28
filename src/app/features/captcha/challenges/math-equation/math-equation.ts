import { Component, input, output, signal, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-math-equation',
  imports: [FormsModule],
  templateUrl: './math-equation.html',
  styleUrl: './math-equation.scss',
})
export class MathEquation {
  question = input.required<String>();
  disabled = input<boolean>(false);
  answer = input<string>('');

  submit = output<void>();
  answerChange = output<string>();

  value = signal('');

  constructor() {
    effect(() => {
      this.value.set(this.answer());
    });
  }

  updateValue(v: string) {
    this.value.set(v);
    this.answerChange.emit(v);
  }
}
