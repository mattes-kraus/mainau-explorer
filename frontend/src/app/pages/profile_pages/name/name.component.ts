import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  templateUrl: './name.component.html'
})

export class NameComponent implements OnInit {
  public first_name = '';
  public last_name = '';
  public error_status = [false, false];
  public error_message = '&nbsp';
  public button_disabled = true;

  constructor(private router: Router, public profileService: ProfileService) { }

  ngOnInit(): void {
    this.profileService.getProfileInfo().subscribe({
      // next: Der Wert kam erfolgreich an!
      //this.info = serverInfo;
      next: (serverInfo) => {
        this.first_name = JSON.parse(JSON.stringify(serverInfo)).first_name;
        this.last_name = JSON.parse(JSON.stringify(serverInfo)).last_name;
      },
      error: (err) => {
        const errorRegex = /^Error occurred while trying to proxy/;
        if (errorRegex.test(err.error)) {
          this.error_status = [true, true];
          this.error_message = 'Backend error.';
        }
        else {
          this.error_status = [true, true];
          this.error_message = 'Unerwarteter Fehler.';
        }
      }
    });
  }

  save(): void {
    if (this.error_status.every(v => !v)) {
      this.profileService.updateFirstName(this.first_name).subscribe();
      this.profileService.updateLastName(this.last_name).subscribe();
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