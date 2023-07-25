import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InputService } from 'src/app/services/input.service';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  selector: 'app-name-input',
  templateUrl: './name-input.component.html',
  styleUrls: ['./name-input.component.css']
})

export class NameInputComponent implements OnInit {
  private active = '';
  public errors = [false, false];
  public first_name = '';
  public last_name = '';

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
    if (this.active === 'name') {
      const { first_name, last_name } = this.profileService.profile_info;
      this.first_name = first_name;
      this.last_name = last_name;
    }
  }

  checkFirstName(): void {
    this.errors[0] = this.inputService.checkName(this.first_name);
    this.checkReady();
  }

  checkLastName(): void {
    this.errors[1] = this.inputService.checkName(this.last_name);
    this.checkReady();
  }

  checkReady(): void {
    if (this.errors[0]) {
      this.message = 'Vorname nicht valide.';
    }
    else if (this.errors[1]) {
      this.message = 'Nachname nicht valide.';
    }
    else if (this.first_name === '' || this.last_name === '')
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.profileService.compareName(this.first_name, this.last_name))
      this.message = 'Bitte eine Änderung eingeben.';
    else
      this.message = '&nbsp';
    this.onMessageChange();
  }
}