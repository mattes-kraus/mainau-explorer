import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InputService } from 'src/app/services/input.service';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  selector: 'app-address-input',
  templateUrl: './address-input.component.html',
  styleUrls: ['./address-input.component.css']
})

export class AddressInputComponent implements OnInit {
  private active = '';
  public errors = Array(4).fill(false);
  public street = '';
  public house_number = '';
  public postal_number = '';
  public city = '';

  @Input()
  message = '';

  @Output()
  messageChange = new EventEmitter<string>();

  onMessageChange(): void {
    this.messageChange.emit(this.message);
  }

  constructor(private route: ActivatedRoute, private inputService: InputService, private profileService: ProfileService) { }

  ngOnInit(): void {
    this.route.url.subscribe(urlSegments => {
      this.active = urlSegments[urlSegments.length - 1].path;
    });
    // We only want to get the existing user values if we are in edit profile
    if (this.active === 'address') {
      const { street, house_number, postal_number, city } = this.profileService.profile_info;
      this.street = street;
      this.house_number = house_number;
      this.postal_number = postal_number.toString();
      this.city = city;
    }
  }

  checkStreet(): void {
    this.errors[0] = this.inputService.checkStreet(this.street);
    this.checkReady();
  }
  checkHouseNumber(): void {
    this.errors[1] = this.inputService.checkHouseNumber(this.house_number);
    this.checkReady();
  }
  checkPostalNumber(): void {
    this.errors[2] = this.inputService.checkPostalNumber(this.postal_number);
    this.checkReady();
  }
  checkCity(): void {
    this.errors[3] = this.inputService.checkName(this.city);
    this.checkReady();
  }

  checkReady(): void {
    if (this.errors[0])
      this.message = 'Straße nicht valide.';
    else if (this.errors[1])
      this.message = 'Hausnummer muss mit einer Zahl anfangen und darf keine Leerzeichen enthalten.';
    else if (this.errors[2])
      this.message = 'PLZ muss 5 Zahlen haben.';
    else if (this.errors[3])
      this.message = 'Ort nicht valide.';
    else if (this.street === '' || this.house_number === '' || this.postal_number === '' || this.city === '')
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.profileService.compareAddress(this.street, this.house_number, Number(this.postal_number), this.city))
      this.message = 'Bitte eine Änderung eingeben.';
    else
      this.message = '&nbsp';

    this.onMessageChange();
  }
}