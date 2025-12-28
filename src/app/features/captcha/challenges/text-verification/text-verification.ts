import {
  Component,
  input,
  output,
  effect,
  viewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
  selector: 'app-text-verification',
  imports: [ReactiveFormsModule],
  templateUrl: './text-verification.html',
  styleUrl: './text-verification.scss',
})
export class TextVerification implements AfterViewInit {
  data = input.required<string>();
  control = input.required<FormControl>();

  submit = output<void>();
  canvas = viewChild<ElementRef<HTMLCanvasElement>>('captchaCanvas');

  constructor() {
    effect(() => {
      const text = this.data();
      if (text) {
        this.drawCaptcha();
      }
    });
  }

  ngAfterViewInit() {
    this.drawCaptcha();
  }

  get hasError(): boolean {
    const ctrl = this.control();
    return ctrl.invalid && ctrl.touched;
  }

  get errorMessage(): string {
    const ctrl = this.control();
    if (ctrl.hasError('required')) {
      return 'Please enter the CAPTCHA text';
    }
    if (ctrl.hasError('minlength')) {
      return 'Answer is too short';
    }
    if (ctrl.hasError('pattern')) {
      return 'Only letters and numbers allowed';
    }
    return '';
  }

  drawCaptcha() {
    const canvasEl = this.canvas()?.nativeElement;
    if (!canvasEl) return;

    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const text = this.data();
    const width = canvasEl.width;
    const height = canvasEl.height;

    ctx.clearRect(0, 0, width, height);

    // Background with gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#f1f5f9');
    gradient.addColorStop(0.5, '#e2e8f0');
    gradient.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Draw MANY random background lines
    ctx.lineWidth = 1;
    for (let i = 0; i < 15; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 100 + 100}, ${Math.random() * 100 + 100}, ${
        Math.random() * 100 + 100
      }, ${Math.random() * 0.4 + 0.2})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    // Add background noise pixels
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 150}, ${Math.random() * 150}, ${
        Math.random() * 150
      }, ${Math.random() * 0.3})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
    }

    // Draw text with heavy distortion
    ctx.font = 'bold 48px Courier New, monospace';
    ctx.textBaseline = 'middle';

    const charWidth = width / text.length;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = charWidth * i + charWidth / 2 + (Math.random() - 0.5) * 10; // Add horizontal jitter
      const y = height / 2 + (Math.random() - 0.5) * 15; // Add vertical jitter

      // Stronger random rotation for each character
      const rotation = (Math.random() - 0.5) * 0.6;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);

      // Random color and size variation
      const colorValue = Math.floor(Math.random() * 80 + 20);
      ctx.fillStyle = `rgb(${colorValue}, ${colorValue}, ${colorValue})`;

      // Random scale
      const scale = 0.9 + Math.random() * 0.3;
      ctx.scale(scale, scale);

      // Draw character with shadow for depth
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.fillText(char, 0, 0);

      ctx.restore();
    }

    // Draw MANY random foreground curved lines
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 100 + 50}, ${Math.random() * 100 + 50}, ${
        Math.random() * 100 + 50
      }, ${Math.random() * 0.4 + 0.3})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height
      );
      ctx.stroke();
    }

    // Add MORE noise dots with varying sizes
    for (let i = 0; i < 150; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 150}, ${Math.random() * 150}, ${
        Math.random() * 150
      }, ${Math.random() * 0.4})`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Add diagonal strikethrough lines
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(100, 116, 139, ${Math.random() * 0.3 + 0.1})`;
      ctx.beginPath();
      const startX = (Math.random() * width) / 2;
      const startY = Math.random() * height;
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + width / 2 + (Math.random() * width) / 2, Math.random() * height);
      ctx.stroke();
    }

    // Add random squiggles
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(150, 150, 150, ${Math.random() * 0.3})`;
      ctx.beginPath();
      let x = Math.random() * width;
      let y = Math.random() * height;
      ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x += (Math.random() - 0.5) * 30;
        y += (Math.random() - 0.5) * 30;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}
