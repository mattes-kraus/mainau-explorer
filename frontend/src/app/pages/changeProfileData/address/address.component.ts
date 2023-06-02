import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';
import { UpdateService } from 'src/app/services/update.service';
import { ProfileService } from 'src/app/services/profile.service';
import { User } from 'src/app/models/user';


@Component({
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.css']
})

export class AddressComponent implements OnInit {
  public info?: User;
  public street = '';
  public houseNr = '';
  public postalNr = '';
  public city = '';
  public error_status = [false, false, false, false];
  public allFilled = false;
  public errorMessage = '';
  public button_disabled = true;

  constructor(public sampleService: SampleService, private router: Router, public updateService: UpdateService, private profileService: ProfileService) { }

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
        this.street = this.info.street;
        this.houseNr = this.info.house_number;
        this.postalNr = this.info.postal_number.toString();
        this.city = this.info.city;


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

      this.updateService.updateStreet(this.street).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.updateService.updateHouseNr(this.houseNr).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.updateService.updatePostalNr(parseInt(this.postalNr)).subscribe({
        next: (value) => {
          console.log(value);
        }
      });

      this.updateService.updateCity(this.city).subscribe({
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

  streetCheck(): void {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !streetRegex.test(this.street) || (this.street.length>60);
    this.checkReady();
  }

  houseNumberCheck(): void {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    this.error_status[1] = !houseNumberRegex.test(this.houseNr) || (this.houseNr.length>60);
    this.checkReady();
  }

  plzCheck(): void {
    const plzRegex = /^[1-9][0-9]{4}$/;
    this.error_status[2] = !plzRegex.test(this.postalNr);
    this.checkReady();
  }

  cityCheck(): void {
    const cityRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[3] = !cityRegex.test(this.city) || (this.city.length>60);
    this.checkReady();
  }

  checkReady(): void {
    if (!this.error_status[0] && !this.error_status[1] && !this.error_status[2] && !this.error_status[3]
      && this.street.length > 0 && this.houseNr.length > 0 && this.city.length > 0) {
      this.errorMessage = '';
      this.button_disabled = false;
    }
    else if(this.error_status[0]){
      this.errorMessage = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if(this.error_status[1]){
      this.errorMessage = 'Hausnummer muss mit Zahl anfangen, darf keine Leerzeichen enthalten und nicht zu lang sein.';
      this.button_disabled = true;
    }
    else if(this.error_status[2]){
      this.errorMessage = 'PLZ muss 5 Zahlen haben.';
      this.button_disabled = true;
    }
    else if(this.error_status[3]){
      this.errorMessage = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else {
      this.button_disabled = true;
      this.errorMessage = '';
    }
  }
}
