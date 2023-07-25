import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-checkbox-input',
    templateUrl: './checkbox-input.component.html',
    styleUrls: ['./checkbox-input.component.css']
})

export class CheckboxInputComponent {
    @Input()
    label = '';
    @Input()
    hidden = false;
    @Input()
    checked = false;

    @Output()
    checkedChange = new EventEmitter<boolean>();

    onCheckedChange(): void {
        this.checkedChange.emit(this.checked);
    }
}