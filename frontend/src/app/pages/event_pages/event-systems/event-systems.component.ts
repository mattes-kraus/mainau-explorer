import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailsService, EventError, EventModel } from 'src/app/services/details.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './event-systems.component.html',
  styleUrls: ['./event-systems.component.css']
})

export class EventSystemsComponent implements OnInit {
  public active = '';
  public event = EventError;
  public loading = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  private error_message = '';
  public cost = '';
  public discount_cost = '';
  public old_cost = '';
  // Rabatt
  public amount = [0, 0, 0, 0, 0];
  public discount_code = '';
  public hidden = true;
  public discount_message = '&nbsp';
  public last_discount = '';
  public tt_message = '';
  // bachelor
  public name = '';
  public card_number = '';
  public security = '';
  public exp_date = '';
  public bachelor_errors = Array(4).fill(false);
  // hci
  public email = '';
  public password = '';
  public hci_errors = [false, false];
  // swp
  public code = '';
  public swp_error = false;
  public finished_loading = false;
  public rating_info = { total: 0, mean: NaN };

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, private paymentService: PaymentService, private router: Router) { }

  public ngOnInit(): void {
    this.route.url.subscribe(urlSegments => this.active = urlSegments[urlSegments.length - 1].path);
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.route.queryParamMap.subscribe(params => {
      const amount_string = params.get('amount');
      if (amount_string) {
        this.amount = amount_string.slice(1, -1).split(',').map((value) => parseInt(value.trim(), 10));
      }
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.event.start_date = this.formatDate(new Date(this.event.start_date));
        this.event.end_date = this.formatDate(new Date(this.event.end_date));
        this.finished_loading = true;
        this.cost = String(this.calculate(this.event));

        this.detailsService.getRating(true, this.event.id, false).subscribe((serverRatingList) => this.rating_info = this.detailsService.calcRatingsInfo(serverRatingList));
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  /**
   * Here we check which provider is needed
   */
  public tryToPay(): void {
    if (this.message === '&nbsp' || this.message === 'Der Server antwortet nicht.') {
      switch (this.active) {
        case 'bachelorcard':
          this.payBachelor();
          return;
        case 'hcipal':
          this.payHci();
          return;
        case 'swpsafe':
          this.paySwp();
          return;
      }
    }
  }

  /**
   * If paying is unsuccessful the wrong values are saved in a service
   */
  private payBachelor(): void {
    console.log('trying to pay....');
    this.loading = true;
    this.paymentService.postBuyEventBachelorcard(this.name, this.card_number, this.security, this.exp_date, this.event.id,
      this.amount[0], this.amount[1], this.amount[2], this.amount[3], this.amount[4], this.discount_code).subscribe({
        next: () => this.router.navigate(['events', this.event.id, 'payment', 'success']),
        error: (err) => {
          this.error_message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          this.message = this.error_message;
          this.paymentService.wrong_name = this.name;
          this.paymentService.wrong_card_number = this.card_number;
          this.paymentService.wrong_security = this.security;
          this.paymentService.wrong_exp_date = this.exp_date;
          this.loading = false;
        }
      });
  }

  /**
   * Here we check if paying is possible; if values match the wanted schemes
   */
  public checkBachelor(): void {
    this.bachelor_errors[0] = this.paymentService.checkName(this.name);
    this.bachelor_errors[1] = this.paymentService.checkCardNumber(this.card_number);
    this.bachelor_errors[2] = this.paymentService.checkSecurity(this.security);
    this.bachelor_errors[3] = this.paymentService.checkExpDate(this.exp_date);
    if (this.bachelor_errors[0])
      this.message = 'Name nicht valide.';
    else if (this.bachelor_errors[1])
      this.message = 'Kartennummer entspricht nicht Format xxxx-xxxx-xxxx-xxxx.';
    else if (this.bachelor_errors[2])
      this.message = 'Prüfziffer muss dreistellig sein.';
    else if (this.bachelor_errors[3])
      this.message = 'Ablaufdatum entspricht nicht Format xx/xx.';
    else if (this.name === '' || (this.card_number === '') || (this.security === '')
      || (this.exp_date === ''))
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.error_message === 'Der Server antwortet nicht.') {
      this.message = '&nbsp';
    }
    else if (this.paymentService.checkWrongBachelor(this.name, this.card_number, this.security, this.exp_date)) {
      this.message = this.error_message;
      this.bachelor_errors.fill(true);
    }
    else
      this.message = '&nbsp';
  }

  /**
* If paying is unsuccessful the wrong values are saved in a service
*/
  private payHci(): void {
    console.log('trying to pay....');
    this.loading = true;
    this.paymentService.postBuyEventHcipal(this.email, this.event.id, this.password,
      this.amount[0], this.amount[1], this.amount[2], this.amount[3], this.amount[4], this.discount_code).subscribe({
        next: () => this.router.navigate(['events', this.event.id, 'payment', 'success']),
        error: (err) => {
          this.error_message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          this.message = this.error_message;
          this.paymentService.wrong_email = this.email;
          this.paymentService.wrong_password = this.password;
          this.loading = false;
        }
      });
  }

  /**
   * Here we check if paying is possible; if values match the wanted schemes
   */
  public checkHci(): void {
    this.hci_errors[0] = this.paymentService.checkEmail(this.email);
    this.hci_errors[1] = this.paymentService.checkPassword(this.password);
    if (this.hci_errors[0])
      this.message = 'Email nicht valide.';
    else if (this.hci_errors[1])
      this.message = 'Passwortlänge muss zwischen 20 und 60 sein.';
    else if (this.email === '' || (this.password === ''))
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.error_message === 'Der Server antwortet nicht.') {
      this.message = '&nbsp';
    }
    else if (this.paymentService.checkWrongHci(this.email, this.password)) {
      this.hci_errors[0] = this.hci_errors[1] = true;
      this.message = this.error_message;
    }
    else
      this.message = '&nbsp';
  }

  /**
* If paying is unsuccessful the wrong values are saved in a service
*/
  private paySwp(): void {
    console.log('trying to pay....');
    this.loading = true;
    this.paymentService.postBuyEventSwpsafe(this.code, this.event.id,
      this.amount[0], this.amount[1], this.amount[2], this.amount[3], this.amount[4], this.discount_code).subscribe({
        next: () => this.router.navigate(['events', this.event.id, 'payment', 'success']),
        error: (err) => {
          this.error_message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          this.message = this.error_message;
          this.paymentService.wrong_code = this.code;
          this.loading = false;
        }
      });
  }

  /**
   * Here we check if paying is possible; if values match the wanted schemes
   */
  public checkSwp(): void {
    this.swp_error = this.paymentService.checkCode(this.code);
    if (this.swp_error)
      this.message = 'Der Code muss 12 Zeichen lang sein.';
    else if (this.code === '')
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.error_message === 'Der Server antwortet nicht.') {
      this.message = '&nbsp';
    }
    else if (this.paymentService.checkWrongSwp(this.code)) {
      this.swp_error = true;
      this.message = this.error_message;
    }
    else
      this.message = '&nbsp';
  }

  public checkDiscount(): void {
    //Rabatt existiert
    if (this.discount_code === '') {
      this.discount_message = 'Es wurde kein Rabattcode eingegeben.';
      return;
    }
    // Parameters: discount_code, eventID, num_adult, num_senior, num_child, num_infant, num_reduced
    this.paymentService.verifyVoucher(this.discount_code, this.event.id, this.amount[0], this.amount[1], this.amount[2], this.amount[3], this.amount[4]).subscribe({
      next: (response) => {
        this.last_discount = '';
        this.hidden = false;
        this.discount_message = '&nbsp';
        this.cost = JSON.parse(JSON.stringify(response)).new_price.toFixed(2);
        this.old_cost = JSON.parse(JSON.stringify(response)).old_price.toFixed(2);
        this.discount_cost = JSON.parse(JSON.stringify(response)).discount.toFixed(2);
      },
      error: () => {
        this.last_discount = this.discount_code;
        this.discount_message = 'Der eingegebene Rabattcode ist leider ungültig.';
      }
    });
  }

  /**
* This is so the user doesn't try the same wrong discount code twice in a row
*/
  public checkLastDiscount(): void {
    (this.discount_code === this.last_discount && this.last_discount !== '') ?
      this.discount_message = 'Der eingegebene Rabattcode ist leider ungültig.' :
      this.discount_message = '&nbsp';

  }

  public removeDiscount(): void {
    this.cost = String(this.calculate(this.event));
    this.discount_code = '';
    this.hidden = true;
  }

  public specialPrice(event: EventModel, percent: number): String {
    const special_price = (this.event.price - (this.event.price * percent)).toFixed(2);
    return special_price;
  }

  public calculate(event: EventModel): String {
    const cost = (this.amount[0] * Number(this.specialPrice(event, 0)) + this.amount[1] * Number(this.specialPrice(event, 0.1)) + this.amount[2] * Number(this.specialPrice(event, 0.2)) + this.amount[3] * Number(this.specialPrice(event, 0.3)) + this.amount[4] * Number(this.specialPrice(event, 0.15))).toFixed(2);
    return cost;
  }

  public tooltip(id: number): void {
    let tmp = '';

    switch (id) {
      case 0:
        tmp = 'Als Erwachsen gelten alle Personen, die keinen Sonderregularien entsprechen.';
        break;
      case 1:
        tmp = 'Als Senioren gelten Personen, die in der Rente und/oder über 64 Jahre alt sind.';
        break;
      case 2:
        tmp = 'Als Kind gelten Personen im Alter zwischen 4 und 14 Jahren.';
        break;
      case 3:
        tmp = 'Als Kleinkind gelten Personen im Alter zwischen 0 und 3 Jahren.';
        break;
      case 4:
        tmp = 'Als ermäßigte Personen gelten Schüler, Auszubildende, Vollzeitstudierende und Menschen ab einem Grad der Behinderung von 80.';
        break;
      default:
        this.tt_message = '';
        break;
    }

    if (this.tt_message === tmp) {
      this.tt_message = '';
    }
    else {
      this.tt_message = tmp;
    }
  }
}