import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UpdateService } from 'src/app/services/update.service';
import { ProfileService } from 'src/app/services/profile.service';
import { User } from 'src/app/models/user';

@Component({
  templateUrl: './name.component.html',
  styleUrls: ['./name.component.css']
})

export class NameComponent implements OnInit {

  public info?: User;
  public firstName = '';
  public lastName = '';
  public error_status = [false, false];
  public errorMessage = '';
  public button_disabled = true;

  constructor(private router: Router, public updateService: UpdateService, private profileService: ProfileService) { }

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
        this.firstName = this.info.first_name;
        this.lastName = this.info.last_name;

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

      this.updateService.updateFirstName(this.firstName).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.updateService.updateLastName(this.lastName).subscribe({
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

    const firstNameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    if (!firstNameRegex.test(this.firstName)) {
      this.error_status[0] = true;
      this.errorMessage = 'Vorname nicht valide.';
    }
    else {
      this.error_status[0] = false;
      this.errorMessage = '';
    }
    this.checkReady();
  }

  lastNameCheck(): void {
    const lastNameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    if (!lastNameRegex.test(this.lastName)) {
      this.error_status[1] = true;
      this.errorMessage = 'Nachname nicht valide.';
    }
    else {
      this.error_status[1] = false;
      this.errorMessage = '';
    }
    this.checkReady();
  }

  checkReady(): void {
    if (!this.error_status[0] && !this.error_status[1] && this.firstName.length > 0 && this.lastName.length > 0) {
      this.errorMessage = '';
      this.button_disabled = false;
    }
    else {
      this.button_disabled = true;
    }
  }

}
