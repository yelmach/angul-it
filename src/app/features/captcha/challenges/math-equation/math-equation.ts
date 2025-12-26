import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Challenge } from '../../../../core/models/challenge';

@Component({
  selector: 'app-math-equation',
  imports: [FormsModule],
  templateUrl: './math-equation.html',
  styleUrl: './math-equation.scss',
})
export class MathEquation {
  question = input.required<String>();

  submit = output<void>();
  answerChange = output<string>();

  value = signal('');

  updateValue(v: string) {
    this.value.set(v);
    this.answerChange.emit(v);
  }
}
