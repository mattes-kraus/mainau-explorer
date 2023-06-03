import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProfileService } from 'src/app/services/profile.service';
import { AboutService } from 'src/app/services/about.service';
import { User } from 'src/app/models/user';

@Component({
  templateUrl: './name.component.html'
})

export class NameComponent implements OnInit {

  public info?: User;
  public first_name = '';
  public last_name = '';
  public error_status = [false, false];
  public error_message = '&nbsp';
  public button_disabled = true;

  constructor(private router: Router, public profileService: ProfileService, private aboutService: AboutService) { }

  ngOnInit(): void {
    this.profileService.getProfileInfo().subscribe({

      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        //this.info = serverInfo;
        this.info = {
          email: JSON.parse(JSON.stringify(serverInfo)).email,
          password: JSON.parse(JSON.stringify(serverInfo)).password,
          first_name: JSON.parse(JSON.stringify(serverInfo)).first_name,
          last_name: JSON.parse(JSON.stringify(serverInfo)).last_name,
          street: JSON.parse(JSON.stringify(serverInfo)).street,
          house_number: JSON.parse(JSON.stringify(serverInfo)).house_number,
          city: JSON.parse(JSON.stringify(serverInfo)).city,
          postal_number: JSON.parse(JSON.stringify(serverInfo)).postal_number
        };
        this.first_name = this.info.first_name;
        this.last_name = this.info.last_name;

      },
      error: (err) => {
        console.error(err);

        this.info
          = {
          email: 'error',
          password: 'error',
          first_name: 'error',
          last_name: 'error',
          street: 'error',
          house_number: 'error',
          city: 'error',
          postal_number: 0
        };

      }
    });
  }

  save(): void {

    if (this.error_status.every(v => !v)) {

      this.profileService.updateFirstName(this.first_name).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.profileService.updateLastName(this.last_name).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.router.navigate(['/profile']);

    }

  }

  cancel(): void {
    this.router.navigate(['/profile']);
  }


  firstNameCheck(): void {

    const first_nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !first_nameRegex.test(this.first_name) || this.first_name.length > 60;
    this.checkReady();
  }

  lastNameCheck(): void {
    const last_nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[1] = !last_nameRegex.test(this.last_name) || this.last_name.length > 60;
    this.checkReady();
  }

  checkReady(): void {
    if (!this.error_status[0] && !this.error_status[1] && this.first_name.length > 0 && this.last_name.length > 0) {
      this.error_message = '&nbsp';
      this.button_disabled = false;
    }
    else if (this.error_status[0]) {
      this.error_message = 'Vorname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.error_message = 'Nachname nicht valide.';
      this.button_disabled = true;
    }
    else {
      this.error_message = '&nbsp';
      this.button_disabled = true;
    }
  }

}
