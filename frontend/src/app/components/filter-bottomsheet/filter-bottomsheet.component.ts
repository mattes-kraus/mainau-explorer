import { Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { DetailsService } from 'src/app/services/details.service';
import { FilterService } from 'src/app/services/filter.service';

@Component({
  selector: 'app-filter-bottomsheet',
  templateUrl: './filter-bottomsheet.component.html',
  styleUrls: ['./filter-bottomsheet.component.css']
})
export class FilterBottomSheetComponent {
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: {
      callback: (value: any) => void, close: () => void
    }, public filter: FilterService, public detailService: DetailsService) { }

  today = new Date();
  sort = ['Alphabetisch', 'Preis', 'Zeitpunkt', 'Bewertungen'];

  public updateEvents(type: string): void {
    if (this.filter.date_range[1] || type === 'reset')
      this.data.callback(type);
  }
}