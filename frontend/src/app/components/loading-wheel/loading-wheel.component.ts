import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-loading-wheel',
  templateUrl: './loading-wheel.component.html',
  styleUrls: ['./loading-wheel.component.css']
})
export class LoadingWheelComponent implements OnInit {
  public initialized = false;

  ngOnInit(): void {
    setTimeout(() => {
      this.initialized = true;
    }, 500);
  }

  @Input()
  general = false;

  @Output()
  hasErrorChange = new EventEmitter<boolean>();

  onHasErrorChange(): void {
    this.hasErrorChange.emit(this.general);
  }
}
