import { Component, input, output, signal, effect } from '@angular/core';

@Component({
  selector: 'app-image-selection',
  imports: [],
  templateUrl: './image-selection.html',
  styleUrl: './image-selection.scss',
})
export class ImageSelection {
  data = input.required<any[]>();
  disabled = input<boolean>(false);
  answer = input<string[]>([]);

  selectionChange = output<string[]>();

  selectedIds = signal<string[]>([]);

  constructor() {
    effect(() => {
      this.selectedIds.set(this.answer());
    });
  }

  toggle(id: string) {
    if (this.disabled()) return;

    this.selectedIds.update((current) => {
      const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];

      this.selectionChange.emit(updated);
      return updated;
    });
  }
}
