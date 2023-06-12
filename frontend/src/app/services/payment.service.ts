import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  constructor() { }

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