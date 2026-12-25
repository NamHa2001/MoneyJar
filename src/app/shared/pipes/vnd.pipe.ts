import { Pipe, PipeTransform } from '@angular/core';

const formatter = new Intl.NumberFormat('vi-VN');

@Pipe({ name: 'vnd' })
export class VndPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }
    // \u00a0 là khoảng trắng không xuống dòng, giữ số và ₫ đi liền nhau
    return `${formatter.format(value)}\u00a0₫`;
  }
}
