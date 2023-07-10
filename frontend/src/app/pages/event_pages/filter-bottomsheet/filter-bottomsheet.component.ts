import { Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-filter-bottomsheet',
  templateUrl: './filter-bottomsheet.component.html',
  styleUrls: ['./filter-bottomsheet.component.css']
})
export class FilterBottomsheetComponent {
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: {min_price: string, max_price: string, min_date: Date, max_date: Date, 
      selected_min_price: string, selected_max_price: string, selected_min_date: Date, selected_max_date: Date,
      callback: (value: any) => void, close: () => void}) {}
  
  min_price = this.data.min_price;
  max_price = this.data.max_price;
  selected_min_price = this.data.selected_min_price;
  selected_max_price = this.data.selected_max_price;
  min_date = this.data.min_date;
  max_date = this.data.max_date;
  selected_min_date = this.data.selected_min_date;
  selected_max_date = this.data.selected_max_date;

public formatPrice(value: number): string {
  const priceRegex = /^(\d+)?\.[0-9]$/;
  if (priceRegex.test(value.toString()))
    return value + '0€';
  if (Number.isInteger(value))
    return value + '.00€';
  return value + '€';
}

protected valueChanged() : void {
  // console.log(this.selected_max_price);
  this.data.callback({
    'selected_min_price': this.selected_min_price,
    'selected_max_price': this.selected_max_price,
    'selected_min_date': this.selected_min_date,
    'selected_max_date': this.selected_max_date
    });
}

protected reset(): void {
  this.selected_min_price = this.min_price;
  this.selected_max_price = this.max_price;
  this.selected_min_date = this.min_date;
  this.selected_max_date = this.max_date;
  this.valueChanged();
  this.data.close();
}

}
