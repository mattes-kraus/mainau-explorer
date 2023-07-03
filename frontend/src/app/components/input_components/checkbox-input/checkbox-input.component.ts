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
    isChecked = false;

    @Output()
    isCheckedChange = new EventEmitter<boolean>();

    onIsCheckedChange(): void {
        this.isCheckedChange.emit(this.isChecked);
    }


    @Input()
    hidden = false;

}