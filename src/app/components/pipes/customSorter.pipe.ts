import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'customSorter',
})
export class CustomSorterPipe implements PipeTransform {
  transform(value: any, args?: any): any {
    if (!Array.isArray(value)) return value;
    const sorterFunction = typeof args === 'function' ? args : args?.[0];
    const data = [...value];
    return sorterFunction ? data.sort(sorterFunction) : data;
  }
}
