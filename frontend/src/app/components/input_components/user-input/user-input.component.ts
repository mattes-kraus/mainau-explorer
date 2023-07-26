import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-user-input',
  templateUrl: './user-input.component.html',
  styleUrls: ['./user-input.component.css']
})

export class UserInputComponent {

  @Input()
  label = '';
  @Input()
  type: 'text' | 'number' | 'password' = 'text';
  @Input()
  text = '';
  @Input()
  error = false;
  @Input()
  hidden = false;
  @Input()
  placeholder = '';

  @Output()
  textChange = new EventEmitter<string>();
  @Output()
  errorChange = new EventEmitter<boolean>();

  onTextChange(): void {
    this.textChange.emit(this.text);
  }

  onErrorChange(): void {
    this.errorChange.emit(this.error);
  }

  clearInput(): void {
    this.text = '';
    this.textChange.emit(this.text);
  }
}