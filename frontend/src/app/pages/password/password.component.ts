import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';

@Component({
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.css']
})

export class PasswordComponent implements OnInit {

    public oldPw = '';
    public newPw1 = '';
    public newPw2 = '';

    constructor(public sampleService: SampleService, private router: Router) { } // SampleService -> PasswordService or UpdateService

    ngOnInit(): void {
        console.log('PasswordPage initialized');
    }

    save(): void {
        //
    }

}


