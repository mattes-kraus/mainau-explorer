import { Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { DetailsService } from 'src/app/services/details.service';
import { FilterService } from 'src/app/services/filter.service';

@Component({
  selector: 'app-filter-bottomsheet',
  templateUrl: './filter-bottomsheet.component.html',
  styleUrls: ['./filter-bottomsheet.component.css']
})

/**
 * Bottomsheet on Sorting Page
 */
export class FilterBottomSheetComponent {
  today = new Date();
  sort = ['Alphabetisch', 'Preis', 'Datum', 'Bewertungen'];

  /**
   * @param data Injected from the event list; is for communication between bottomsheet and eventlist  
   * @param filterservice provides function for price filtering
   * @param detailService here mainly used for string formatting functions
   */
  constructor(@Inject(MAT_BOTTOM_SHEET_DATA) public data: {
    callback: (type: string) => void, close: () => void
  },
    public filterservice: FilterService, public detailService: DetailsService) { }

  /**
   * Bottom sheet lets event component know what was changed
   */
  public updateEvents(type: string): void {
    if (this.filterservice.date_range[1] || type === 'reset')
      this.data.callback(type);
  }
}