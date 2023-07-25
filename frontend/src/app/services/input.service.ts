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

  public checkEmail(email: string): boolean {
    return (!isEmail(email) || email.length > 60) && email !== '';
  }

  public checkWrongEmail(email: string): boolean {
    return email === this.wrong_email && email !== '';
  }

  public checkPassword(password: string): boolean {
    return (password.length < 8 || password.length > 60) && password !== '';
  }

  public checkWrongPassword(password: string): boolean {
    return password === this.wrong_password && password !== '';
  }

  public comparePasswords(first: string, second: string): boolean {
    return first !== second && !this.checkPassword(first)
      && first !== '' && !this.checkPassword(second) && second !== '';
  }

  public compareOldCurrent(old: string, first: string, second: string): boolean {
    return old === first && first === second && !this.checkPassword(first)
      && first !== '';
  }

  public checkName(name: string): boolean {
    const first_name_regex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!first_name_regex.test(name) || name.length > 60) && name !== '';
  }

  public checkStreet(street: string): boolean {
    const street_regex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!street_regex.test(street) || street.length > 60) && street !== '';
  }

  public checkHouseNumber(house_number: string): boolean {
    const house_number_regex = /^[1-9][a-zA-Z0-9]*$/;
    return (!house_number_regex.test(house_number) || house_number.length > 60) && house_number !== '';
  }

  public checkPostalNumber(postal_number: string): boolean {
    const postal_number_regex = /^[0-9]{5}$/;
    return !postal_number_regex.test(postal_number) && postal_number !== '';
  }
}