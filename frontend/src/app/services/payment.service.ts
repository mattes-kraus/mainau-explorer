import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import isEmail from 'validator/lib/isEmail';
import { EventModel } from '../models/event';

@Injectable({
  providedIn: 'root'
})

export class PaymentService {
  // Remembers last tried to display the corresponding error message
  // Wrong bachelorcard
  public wrong_name = '';
  public wrong_card_number = '';
  public wrong_security = '';
  public wrong_exp_date = '';
  // Wrong hcipal
  public wrong_email = '';
  public wrong_password = '';
  // Wrong swpsafe
  public wrong_code = '';
  // Ticket amounts for the different categories
  public amount = Array(5).fill(0);
  // Handles which tooltip is currently active for the ticket types
  public current_tooltip = Array(5).fill(false);

  constructor(private http: HttpClient) { }

  public postBuyEventBachelorcard(full_name: string, card_number: string, security: string, exp_date: string, event_ID: number,
    num_adult: number, num_senior: number, num_child: number, num_infant: number, num_reduced: number, discount_code: string): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/bachelorcard', { full_name, card_number, security, exp_date, event_ID, num_adult, num_senior, num_child, num_infant, num_reduced, discount_code }).pipe(shareReplay());
  }

  /**
   * Checks if input is first and last name
   */
  public checkName(name: string): boolean {
    const name_regex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+ [a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð,.'-]+$/u;
    return (!name_regex.test(name) || (name.length > 60)) && name !== '';
  }

  public checkCardNumber(card_number: string): boolean {
    const card_number_regex = /^(([0-9]{4})-){3}[0-9]{4}$/;
    return (!card_number_regex.test(card_number) || (card_number.length > 60)) && card_number !== '';
  }

  public checkSecurity(security: string): boolean {
    return (security.length !== 3) && security !== '';
  }

  public checkExpDate(exp_date: string): boolean {
    const date_regex = /^(0?[1-9]|1[0-2])\/([0-9]{2})$/;
    return !date_regex.test(exp_date) && exp_date !== '';
  }

  public checkWrongBachelor(name: string, card_number: string, security: string, exp_date: string): boolean {
    return name === this.wrong_name && name !== '' && card_number === this.wrong_card_number && card_number !== '' &&
      security === this.wrong_security && security !== '' && exp_date === this.wrong_exp_date && exp_date !== '';
  }

  public postBuyEventHcipal(email: string, event_ID: number, password: string,
    num_adult: number, num_senior: number, num_child: number, num_infant: number, num_reduced: number, discount_code: string): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/hcipal', { email, event_ID, password, num_adult, num_senior, num_child, num_infant, num_reduced, discount_code }).pipe(shareReplay());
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

  public postBuyEventSwpsafe(code: string, event_ID: number, num_adult: number, num_senior: number, num_child: number, num_infant: number, num_reduced: number, discount_code: string): Observable<JSON> {
    return this.http.post<JSON>('/api/pay/swpsafe', { code, event_ID, num_adult, num_senior, num_child, num_infant, num_reduced, discount_code }).pipe(shareReplay());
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
      case 'Internal error, server didn\'t respond.':
        return 'Der Server antwortet nicht.';
      default:
        return message;
    }
  }

  public verifyVoucher(discount_code: string, event_ID: number, num_adult: number, num_senior: number, num_child: number, num_infant: number,
    num_reduced: number): Observable<JSON> {
    return this.http.post<JSON>('/api/verifyVoucher', {
      discount_code, event_ID, num_adult, num_senior, num_child, num_infant, num_reduced
    }).pipe(shareReplay());
  }

  public specialPrice(event: EventModel, percent: number): String {
    const special_price = (event.price - (event.price * percent)).toFixed(2);
    return special_price;
  }

  public calculate(event: EventModel): String {
    const cost = (this.amount[0] * Number(this.specialPrice(event, 0)) + this.amount[1] * Number(this.specialPrice(event, 0.1)) + this.amount[2] * Number(this.specialPrice(event, 0.2)) + this.amount[3] * Number(this.specialPrice(event, 0.3)) + this.amount[4] * Number(this.specialPrice(event, 0.15))).toFixed(2);
    return cost;
  }

  public selectTooltip(id: number): void {
    console.log(id);
    this.current_tooltip.forEach((d, i) => {
      this.current_tooltip[i] = (i === id) ? !d : false;
    });
    console.log(this.current_tooltip);
  }
}