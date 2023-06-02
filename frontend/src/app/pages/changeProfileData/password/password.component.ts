import { Component } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';
import { UpdateService } from 'src/app/services/update.service';

@Component({
    templateUrl: './password.component.html',
    styleUrls: ['./password.component.css']
})
export class PasswordComponent {
    public oldPw = '';
    public newPw1 = '';
    public newPw2 = '';
    public error_status = [false, false, false];
    public errorMessage = '';
    public button_disabled = true;

    constructor(public sampleService: SampleService, private router: Router, public updateService: UpdateService) { } // SampleService -> PasswordService or UpdateService

    save(): void {
        //let isValid = false;
        this.updateService.verifyPassword(this.oldPw).subscribe({
            // next: Der Wert kam erfolgreich an!
            next: (/*serverInfo*/) => {
                //console.log(serverInfo);
                //isValid = JSON.parse(JSON.stringify(serverInfo)).valid;
                //console.log(isValid);
                this.error_status[0] = false;
                if (this.error_status.every(v => !v)) {
                    this.updateService.updatePassword(this.newPw1).subscribe({
                        next: (value) => {
                            console.log(value);
                        }
                    });
                    this.router.navigate(['/profile']);
                }
            },
            error: () => {
                this.error_status[0] = true;
                this.errorMessage = 'Aktuelles Passwort ist falsch.';
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/profile']);
    }

    passwordCheck(): void {
        this.error_status[1] = (this.newPw1.length < 8) || (this.newPw2 !== '' && this.newPw1 !== this.newPw2) || (this.newPw1.length>60);
        this.error_status[2] = (this.newPw2 !== '' && this.newPw1 !== this.newPw2);
        /** 
        if (this.newPw1.length < 8) {
            this.error_status[1] = true;
            this.errorMessage = 'Passwortlänge muss mind. 8 sein.';
        }
        else if (this.newPw2 !== '' && this.newPw1 !== this.newPw2) {
            this.error_status[1] = true;
            this.error_status[2] = true;
            this.errorMessage = 'Passwörter stimmen nicht überein.';
        }
        else {
            this.error_status[1] = false;
            this.error_status[2] = false;
            this.errorMessage = '';
        }
        */
        this.checkReady();
    }

    passwordAgainCheck(): void {

        this.error_status[1] = (this.newPw1 !== this.newPw2) || !(this.newPw1.length > 7) || (this.newPw1.length>60);
        this.error_status[2] = (this.newPw1 !== this.newPw2);

        /** 
        if (this.newPw1.length < 8) {
            this.error_status[1] = true;
            this.errorMessage = 'Passwortlänge muss mind. 8 sein.';
        }
        else if (this.newPw1 !== this.newPw2) {
            this.error_status[1] = true;
            this.error_status[2] = true;
            this.errorMessage = 'Passwörter stimmen nicht überein.';
        }
        else {
            this.error_status[1] = false;
            this.error_status[2] = false;
            this.errorMessage = '';
        }
        */
        this.checkReady();
    }

    checkReady(): void {
        if (!this.error_status[1] && !this.error_status[2]) {
            this.errorMessage = '';
            this.button_disabled = false;
        }
        else if (this.error_status[1] && this.error_status[2]) {
            this.errorMessage = 'Passwörter stimmen nicht überein.'; 
            this.button_disabled = true;
          }
        else if (this.error_status[1]) {
            this.errorMessage = 'Passwortlänge muss zwischen 8 und 50 sein.';
            this.button_disabled = true;
          }
        else {
            this.errorMessage = '';
            this.button_disabled = true;
        }
    }
}