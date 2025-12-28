import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-text-verification',
  imports: [FormsModule],
  templateUrl: './text-verification.html',
  styleUrl: './text-verification.scss',
})
export class TextVerification {
  data = input.required<string>();
  disabled = input<boolean>(false);

  submit = output<void>();
  answerChange = output<string>();

  value = signal('');

  updateValue(v: string) {
    this.value.set(v);
    this.answerChange.emit(v);
  }
}
