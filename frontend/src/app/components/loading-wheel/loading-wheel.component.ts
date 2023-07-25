import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-loading-wheel',
  templateUrl: './loading-wheel.component.html',
  styleUrls: ['./loading-wheel.component.css']
})
export class LoadingWheelComponent implements OnInit {
  public initialized = false;

  /**
   * We want the loading wheel to appear after 0.5 seconds,
   * so it doesn't ruin fast loading
   */
  ngOnInit(): void {
    setTimeout(() => {
      this.initialized = true;
    }, 500);
  }

  /**
   * This determines the size of the loading wheel, general means it is a big one meant
   * for the entire page
   */
  @Input()
  general = false;

  @Output()
  hasErrorChange = new EventEmitter<boolean>();

  onHasErrorChange(): void {
    this.hasErrorChange.emit(this.general);
  }
}
