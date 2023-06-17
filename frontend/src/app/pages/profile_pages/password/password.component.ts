import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
    templateUrl: './password.component.html'
})

export class PasswordComponent {
    public old_password = '';
    public new_password1 = '';
    public new_password2 = '';
    public error_status = [false, false, false];
    public error = false;
    public message = 'Alle Felder müssen ausgefüllt sein.';
    public button_disabled = true;

    constructor(private router: Router, public profileService: ProfileService) { }

    save(): void {
        if (!this.button_disabled) {
            this.profileService.verifyPassword(this.old_password).subscribe({
                // next: Der Wert kam erfolgreich an!
                next: () => {
                    this.error_status[0] = false;
                    if (this.error_status.every(v => !v)) {
                        this.profileService.updatePassword(this.new_password1).subscribe();
                        this.router.navigate(['/profile']);
                    }
                },
                error: (err) => {
                    this.error = true;
                    const errorRegex = /^Error occurred while trying to proxy/;
                    if (errorRegex.test(err.error)) {
                        this.error_status = [true, true, true, true, true, true, true, true, true];
                        this.message = 'Backend error.';
                    }
                    else {
                        this.error_status[0] = true;
                        this.message = 'Aktuelles Passwort ist falsch.';
                    }
                }
            });
        }
    }

    cancel(): void {
        this.router.navigate(['/profile']);
    }

    oldPasswordCheck(): void {
        this.error_status[0] = this.old_password.length < 8 || this.new_password1.length > 80;
        this.checkReady();
    }
    passwordCheck(): void {
        this.error_status[1] = this.new_password1.length < 8 || this.new_password1.length > 80 || this.new_password2 !== '' && this.new_password1 !== this.new_password2;
        this.error_status[2] = this.new_password2 !== '' && this.new_password1 !== this.new_password2;
        this.checkReady();
    }

    passwordAgainCheck(): void {
        this.error_status[1] = this.new_password1.length < 8 || this.new_password1.length > 80 || this.new_password2 !== '' && this.new_password1 !== this.new_password2;
        this.error_status[2] = (this.new_password1 !== this.new_password2);
        this.checkReady();
    }

    checkReady(): void {
        (this.error_status.some((e) => e === true)) ?
            this.error = true : this.error = false;
        if (!this.error_status[1] && !this.error_status[2] && this.new_password1.length > 7 && this.new_password2.length > 7) {
            this.message = '&nbsp';
            this.button_disabled = false;
        }
        else if (this.error_status[0]) {
            this.message = 'Aktuelles Passwort muss zwischen 8 und 60 Zeichen sein.';
            this.button_disabled = true;
        }
        else if (this.error_status[1] && !this.error_status[2]) {
            this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
            this.button_disabled = true;
        }
        else if (this.error_status[2]) {
            this.message = 'Passwörter stimmen nicht überein.';
            this.button_disabled = true;
        }
        else {
            this.message = 'Alle Felder müssen ausgefüllt sein.';
            this.button_disabled = true;
        }
    }
}