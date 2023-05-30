import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';
import { UpdateService } from 'src/app/services/update.service';

@Component({
    templateUrl: './password.component.html',
    styleUrls: ['./password.component.css']
})

export class PasswordComponent implements OnInit {

    public oldPw = '';
    public newPw1 = '';
    public newPw2 = '';
    public error_status = [false, false, false];

    constructor(public sampleService: SampleService, private router: Router, public updateService: UpdateService) { } // SampleService -> PasswordService or UpdateService

    ngOnInit(): void {
        console.log('PasswordPage initialized');
    }

    save(): void {

        //let isValid = false;
        this.updateService.verifyPassword(this.oldPw).subscribe({

            // next: Der Wert kam erfolgreich an!
            next: (/*serverInfo*/) => {
                //console.log(serverInfo);
                //isValid = JSON.parse(JSON.stringify(serverInfo)).valid;
                //console.log(isValid);

                this.error_status[0] = false;

                if (this.newPw1 === this.newPw2 && this.newPw1.length >= 8) {
                    this.updateService.updatePassword(this.newPw1).subscribe({
                        next: (value) => {
                            console.log(value);
                        }
                    });
                    this.error_status[1] = false;
                    this.error_status[2] = false;
                    this.router.navigate(['/profile']);
                } 
                if (this.newPw1 === '' && this.newPw2 === '') {
                    this.error_status[1] = true;
                    this.error_status[2] = false;
                } else {
                    this.error_status[1] = true;
                    this.error_status[2] = true;
                }

            },
            error: () => {
                this.error_status[0] = true;
            }

        });





    }

    cancel(): void {
        this.router.navigate(['/profile']);
    }

    passwordCheck(): void {
        this.error_status[1] = (this.newPw1.length < 8) || (this.newPw2 !== '' && this.newPw1 !== this.newPw2);
        this.error_status[2] = (this.newPw2 !== '' && this.newPw1 !== this.newPw2);
    }


    passwordAgainCheck(): void {
        this.error_status[1] = (this.newPw1 !== this.newPw2) || !(this.newPw1.length > 7);
        this.error_status[2] = (this.newPw1 !== this.newPw2);
    }

}


