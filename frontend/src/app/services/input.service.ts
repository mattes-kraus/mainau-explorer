import { Injectable } from '@angular/core';
import isEmail from 'validator/lib/isEmail';


@Injectable({
  providedIn: 'root'
})

export class InputService {
  constructor() { }

  public check(type: string, value: string): boolean {
    switch (type) {
      case 'email':
        return this.emailCheck(value);
      case 'password':
        return this.passwordCheck(value);
      case 'first_name':
      case 'last_name':
      case 'city':
        return this.nameCheck(value);
      default:
        return false;
    }
  }

  nameCheck(value: string): boolean {
    const first_nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!first_nameRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  streetCheck(value: string): boolean {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    return (!streetRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  house_numberCheck(value: string): boolean {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    return (!houseNumberRegex.test(value) || value.length > 60) && !(value.length === 0);
  }

  postal_numberCheck(value: string): boolean {
    return (value.length !== 5) && !(value.length === 0);
  }

  emailCheck(value: string): boolean {
    return (!isEmail(value) || value.length > 60) && !(value.length === 0);
  }

  passwordCheck(value: string): boolean {
    return (value.length < 8 || value.length > 60) && !(value.length === 0);
  }
}