import { Component, input } from '@angular/core';

/**
 * Plain accessible table: the "Data table" view of every chart.
 * Attribute selector on <table>, so the DOM stays exactly the prototype's (no wrapper element).
 */
@Component({
  selector: 'table[appDataTable]',
  template: `
    <thead><tr>@for (h of head(); track $index) { <th>{{ h }}</th> }</tr></thead>
    <tbody>
      @for (row of rows(); track $index) {
        <tr>@for (c of row; track $index) { <td>{{ c }}</td> }</tr>
      }
    </tbody>
  `,
})
export class DataTable {
  readonly head = input.required<string[]>();
  readonly rows = input.required<(string | number)[][]>();
}
