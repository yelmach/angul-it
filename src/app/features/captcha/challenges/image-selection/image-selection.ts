import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-image-selection',
  imports: [],
  templateUrl: './image-selection.html',
  styleUrl: './image-selection.scss',
})
export class ImageSelection {
  data = input.required<any[]>();
  selectionChange = output<string[]>();

  selectedIds = signal<string[]>([]);

  toggle(id: string) {
    this.selectedIds.update((current) => {
      const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];

      this.selectionChange.emit(updated);
      return updated;
    });
  }
}
