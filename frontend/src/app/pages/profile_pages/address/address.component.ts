import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  templateUrl: './address.component.html'
})

export class AddressComponent implements OnInit {
  public street = '';
  public house_number = '';
  public postal_number = '';
  public city = '';
  public error_status = [false, false, false, false];
  public error_message = '&nbsp';
  public button_disabled = true;

  constructor(private router: Router, public profileService: ProfileService) { }

  ngOnInit(): void {
    this.profileService.getProfileInfo().subscribe({
      // next: Der Wert kam erfolgreich an!
      //this.info = serverInfo;
      next: (serverInfo) => {
        console.log(serverInfo);
        this.street = serverInfo.street;
        this.house_number = serverInfo.house_number;
        this.postal_number = String(serverInfo.postal_number);
        this.city = serverInfo.city;
      },
      error: (err) => {
        const errorRegex = /^Error occurred while trying to proxy/;
        if (errorRegex.test(err.error)) {
          this.error_status = [true, true, true, true];
          this.error_message = 'Backend error.';
        }
        else {
          this.error_status = [true, true, true, true];
          this.error_message = 'Unerwarteter Fehler.';
        }
      }
    });
  }

  save(): void {
    if (this.error_status.every(v => !v)) {
      this.profileService.updateStreet(this.street).subscribe();
      this.profileService.updateHouseNumber(this.house_number).subscribe();
      this.profileService.updatePostalNumber(Number(this.postal_number)).subscribe();
      this.profileService.updateCity(this.city).subscribe();
      this.router.navigate(['/profile']);
    }
  }

  cancel(): void {
    this.router.navigate(['/profile']);
  }

  streetCheck(): void {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !streetRegex.test(this.street) || this.street.length > 60;
    this.checkReady();
  }

  houseNumberCheck(): void {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    this.error_status[1] = !houseNumberRegex.test(this.house_number) || this.house_number.length > 60;
    this.checkReady();
  }

  postalNumberCheck(): void {
    this.error_status[2] = this.postal_number.length !== 5;
    this.checkReady();
  }

  cityCheck(): void {
    const cityRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[3] = !cityRegex.test(this.city) || this.city.length > 60;
    this.checkReady();
  }

  checkReady(): void {
    if (!this.error_status[0] && !this.error_status[1] && !this.error_status[2] && !this.error_status[3]
      && this.street.length > 0 && this.house_number.length > 0 && this.city.length > 0) {
      this.error_message = '&nbsp';
      this.button_disabled = false;
    }
    else if (this.error_status[0]) {
      this.error_message = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.error_message = 'Hausnummer muss mit einer Zahl anfangen und darf keine Leerzeichen enthalten.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.error_message = 'PLZ muss 5 Zahlen haben.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.error_message = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else {
      this.error_message = '&nbsp';
      this.button_disabled = true;
    }
  }
}