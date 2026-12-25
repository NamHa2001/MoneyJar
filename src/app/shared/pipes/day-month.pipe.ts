import { Pipe, PipeTransform } from '@angular/core';
import { Timestamp } from 'firebase/firestore';

// en-GB cho ra đúng dạng dd/MM
const formatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
});

@Pipe({ name: 'dayMonth' })
export class DayMonthPipe implements PipeTransform {
  transform(value: Timestamp | Date | null | undefined): string {
    if (!value) {
      return '';
    }
    return formatter.format(value instanceof Date ? value : value.toDate());
  }
}
