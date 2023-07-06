import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailsService, EventModel, EventError } from 'src/app/services/details.service';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;
  public amount = [1,0,0,0,0];
  public message ='&nbsp';

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, private router: Router) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public specialPrice(event: EventModel, percent: number):String{
    //const special_price= this.event.price*percent/100;
    const special_price= (this.event.price-(this.event.price*percent)).toFixed(2);
    return special_price;
  }

  public subtract(id: number):void{
    this.amount[id]-=1;
    this.ticketAmount();
  }

  public add(id: number):void{
    this.amount[id]+=1;
    this.ticketAmount();
  }

  public ticketAmount():boolean{
    for(const i of this.amount){
      if(Number(i)>0){
        this.message='&nbsp';
        return true;
      }
    }
    this.message='Bitte wählen Sie mindestens ein Ticket aus.';
    return false;
  }

  public calculate(event: EventModel):String{
    const cost = (this.amount[0]*Number(this.specialPrice(event,0))+this.amount[1]*Number(this.specialPrice(event,0.1))+this.amount[2]*Number(this.specialPrice(event,0.2))+this.amount[3]*Number(this.specialPrice(event,0.3))+this.amount[4]*Number(this.specialPrice(event,0.15))).toFixed(2);
    return cost;
  }

  public goToBachelor(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'bachelorcard'], {
        queryParams: { amount: amountString }
      });
    }
  }

  public goToHci(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'hcipal'], {
        queryParams: { amount: amountString }
      });
    }
  }

  public goToSwp(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'swpsafe'], {
        queryParams: { amount: amountString }
      });
    }
  }

}
