import { Injectable } from '@angular/core';
import isEmail from 'validator/lib/isEmail';

@Injectable({
  providedIn: 'root'
})

export class InputService {
  // Remembers between login/register
  public last_email = '';
  public last_password = '';
  // This is either in login where email and password don't match up, in register
  // when email is taken or in edit password for the old password
  public wrong_email = '';
  public wrong_password = '';

  public checkEmail(value: string): boolean {
    return (!isEmail(value) || value.length > 60) && value !== '';
  }

  public checkWrongEmail(value: string): boolean {
    return value === this.wrong_email && value !== '';
  }

  public checkPassword(value: string): boolean {
    return (value.length < 8 || value.length > 60) && value !== '';
  }

  public checkWrongPassword(value: string): boolean {
    return value === this.wrong_password && value !== '';
  }

  public comparePasswords(first: string, second: string): boolean {
    return first !== second && !this.checkPassword(first)
      && first !== '' && !this.checkPassword(second) && second !== '';
  }

  public compareOldCurrent(old: string, first: string, second: string): boolean {
    return old === first && first === second && !this.checkPassword(first)
      && first !== '';
  }

  public checkName(value: string): boolean {
    const first_nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!first_nameRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  public checkStreet(value: string): boolean {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!streetRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  public checkHouseNumber(value: string): boolean {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    return (!houseNumberRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  public checkPostalNumber(value: string): boolean {
    const postalNumberRegex = /^[0-9]{5}$/;
    return !postalNumberRegex.test(value) && !(value.length === 0);
  }
}