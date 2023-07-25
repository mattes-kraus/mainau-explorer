import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InputService } from 'src/app/services/input.service';
import { ProfileService, UserError } from 'src/app/services/profile.service';
import { NameInputComponent } from 'src/app/components/input_components/name-input/name-input.component';
import { AddressInputComponent } from 'src/app/components/input_components/address-input/address-input.component';
import { LoginInputComponent } from 'src/app/components/input_components/login-input/login-input.component';
import { BackButtonComponent } from 'src/app/components/back-button/back-button.component';
@Component({
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})

export class EditProfileComponent implements OnInit {
  public active = '';
  public error = false;
  public message = 'Bitte eine Änderung eingeben.';
  public profile_info = UserError;
  private error_regex = /^Error occurred while trying to proxy/;
  public finished_loading = false;

  @ViewChild('backButton', { static: false }) backButton!: BackButtonComponent;
  @ViewChild('nameInput', { static: false }) nameInput!: NameInputComponent;
  @ViewChild('addressInput', { static: false }) addressInput!: AddressInputComponent;
  @ViewChild('loginInput', { static: false }) loginInput!: LoginInputComponent;

  constructor(private route: ActivatedRoute, private profileService: ProfileService, private inputService: InputService) { }

  public async ngOnInit(): Promise<void> {
    await this.profileService.addProfileInfo();
    this.profile_info = this.profileService.profile_info;
    this.route.url.subscribe(urlSegments => this.active = urlSegments[urlSegments.length - 1].path);
    // Fields are prefilled for everything else
    if (this.active === 'password')
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    this.finished_loading = true;
  }

  public save(): void {
    if (this.message === '&nbsp') {
      switch (this.active) {
        case 'name':
          this.saveName();
          return;
        case 'address':
          this.saveAddress();
          return;
        case 'password':
          this.savePassword();
          return;
      }
    }
  }

  private saveName(): void {
    this.profileService.updateFirstName(this.nameInput.first_name).subscribe();
    this.profileService.updateLastName(this.nameInput.last_name).subscribe({
      next: () => this.backButton.back(),
      error: (err) => {
        if (this.error_regex.test(err.error))
          this.message = 'Backend error.';
        else
          this.message = 'Unerwarteter Fehler.';
      }
    });
  }

  private saveAddress(): void {
    this.profileService.updateStreet(this.addressInput.street).subscribe();
    this.profileService.updateHouseNumber(this.addressInput.house_number).subscribe();
    this.profileService.updatePostalNumber(Number(this.addressInput.postal_number)).subscribe();
    this.profileService.updateCity(this.addressInput.city).subscribe({
      next: () => this.backButton.back(),
      error: (err) => {
        if (this.error_regex.test(err.error))
          this.message = 'Backend error.';
        else
          this.message = 'Unerwarteter Fehler.';
      }
    });
  }

  private savePassword(): void {
    this.profileService.verifyPassword(this.loginInput.old_password).subscribe({
      next: () => {
        this.profileService.updatePassword(this.loginInput.password).subscribe();
        this.inputService.last_password = '';
        this.backButton.back();
      },
      error: (err) => {
        if (this.error_regex.test(err.error)) {
          this.message = 'Backend error.';
        }
        else {
          this.inputService.wrong_password = this.loginInput.old_password;
          this.loginInput.checkOldPassword();
        }
      }
    });
  }
}