import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import isEmail from 'validator/lib/isEmail';

@Injectable({
  providedIn: 'root'
})

export class PaymentService {
  // Remembers last tried
  // wrong bachelorcard
  public wrong_name = '';
  public wrong_card_number = '';
  public wrong_security = '';
  public wrong_exp_date = '';
  // wrong hcipal
  public wrong_email = '';
  public wrong_password = '';
  // wrong swpsafe
  public wrong_code = '';

  constructor(private http: HttpClient) { }

  public postBuyEventBachelorcard(fullname: string, cardnumber: string, security: string, expdate: string, eventID: number): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/bachelorcard', { fullname, cardnumber, security, expdate, eventID }).pipe(shareReplay());
  }

  public checkName(name: string): boolean {
    const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+ [a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð,.'-]+$/u;
    return (!nameRegex.test(name) || (name.length > 60)) && name !== '';
  }

  public checkCardNumber(card_number: string): boolean {
    const cardNumberRegex = /^(([0-9]{4})-){3}[0-9]{4}$/;
    return (!cardNumberRegex.test(card_number) || (card_number.length > 60)) && card_number !== '';
  }

  public checkSecurity(security: string): boolean {
    return (security.length !== 3) && security !== '';
  }

  public checkExpDate(exp_date: string): boolean {
    const dateRegex = /^(0?[1-9]|1[0-2])\/([0-9]{2})$/;
    return !dateRegex.test(exp_date) && exp_date !== '';
  }

  public checkWrongBachelor(name: string, card_number: string, security: string, exp_date: string): boolean {
    return name === this.wrong_name && name !== '' && card_number === this.wrong_card_number && card_number !== '' &&
      security === this.wrong_security && security !== '' && exp_date === this.wrong_exp_date && exp_date !== '';
  }

  public postBuyEventHcipal(email: string, eventID: number, password: string): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/hcipal', { email, eventID, password }).pipe(shareReplay());
  }

  public checkEmail(email: string): boolean {
    return (!isEmail(email) || email.length > 60) && email !== '';
  }

  public checkPassword(password: string): boolean {
    return (password.length < 20 || password.length > 60) && password !== '';
  }

  public checkWrongHci(email: string, password: string): boolean {
    return email === this.wrong_email && email !== '' && password === this.wrong_password && password !== '';
  }

  public postBuyEventSwpsafe(code: string, eventID: number): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/swpsafe', { code, eventID }).pipe(shareReplay());
  }

  public checkCode(code: string): boolean {
    return code.length !== 12 && code !== '';
  }

  public checkWrongSwp(code: string): boolean {
    return code === this.wrong_code && code !== '';
  }

  public translateError(message: string): string {
    switch (message) {
      case 'Only german payments are accepted.':
        return 'Nur deutsche Zahlungsanbieter sind möglich.';
      case 'Invalid data':
        return 'Daten nicht valide.';
      case 'Not enough balance on account':
        return 'Nicht genug Guthaben vorhanden.';
      case 'Bachelorcard is expired':
        return 'Bachelorcard ist abgelaufen.';
      default:
        return message;
    }
  }
}