import { Component, OnInit,/*qr code kram AfterViewInit, ViewChild, ElementRef*/  } from '@angular/core';
import { Router } from '@angular/router';
import { TicketError } from 'src/app/models/ticket';
import { DetailsService, EventError, EventModel } from 'src/app/services/details.service';
import { LoginService } from 'src/app/services/login.service';
import { TicketService, TicketModel } from 'src/app/services/tickets.service';
//qr-code der nicht funktioniert
//import * as qrCode from 'qrcode';	
//import fs from 'fs';				
//import path from 'path';

@Component({
  templateUrl: './tickets-details.component.html',
  styleUrls: ['./tickets-details.component.css']
})
export class TicketsDetailsComponent /*implements AfterViewInit*/ {
  /*noch mehr qr code try and errror @ViewChild('qrContainer', { static: true }) qrContainer!: ElementRef;*/
  public finished_loading = false;
  public ticket= TicketError;
  public event= EventError;
  public tt_message='';
  public ticketcode ='';

  constructor(private router: Router, private loginService: LoginService, private ticketService: TicketService,
    public detailsService: DetailsService) { }

    public ngOnInit(): void {
      this.ticket=JSON.parse(localStorage.getItem('ticket') as string);

      this.detailsService.getEventInfo(this.ticket.event_id).subscribe({
        next: (serverInfo) => {
          this.event = JSON.parse(JSON.stringify(serverInfo));
          this.ticketcode=this.generateTicketcode();
          this.finished_loading=true;
          //qr code der nicht funktioniert
          //this.getQR();
        },
        error: (err) => {
          console.error(err);
        }
      });      
    }
    /*für qr code
    public ngAfterViewInit(): void {
      console.log('ngAfterViewInit called.');
      this.getQR();
    }*/

    public specialPrice(event: EventModel, percent: number):String{
      //const special_price= this.event.price*percent/100;
      const special_price= (this.event.price-(this.event.price*percent)).toFixed(2);
      return special_price;
    }
  
    public calculate(event: EventModel):String{
      const cost = (this.ticket.num_adult*Number(this.specialPrice(event,0))+this.ticket.num_senior*Number(this.specialPrice(event,0.1))+this.ticket.num_child*Number(this.specialPrice(event,0.2))+this.ticket.num_infant*Number(this.specialPrice(event,0.3))+this.ticket.num_reduced*Number(this.specialPrice(event,0.15))).toFixed(2);
      return cost;
    }
  
    public tooltip(id:number):void{
      let tmp='';
      
      switch(id){
        case 0:
          tmp='Als Erwachsen gelten alle Personen, die keinen Sonderregularien entsprechen.';
          break;
        case 1:
          tmp='Als Senioren gelten Personen, die in der Rente und/oder über 64 Jahre alt sind.';
          break;
        case 2:
          tmp='Als Kind gelten Personen im Alter zwischen 4 und 14 Jahren.';
          break;
        case 3:
          tmp='Als Kleinkind gelten Personen im Alter zwischen 0 und 3 Jahren.';
          break;
        case 4:
          tmp='Als ermäßigte Personen gelten Schüler, Auszubildende, Vollzeitstudierende und Menschen ab einem Grad der Behinderung von 80.';
          break;
        default:
          this.tt_message='';
          break;
      }
      
      if(this.tt_message===tmp){
        this.tt_message='';
      }
      else{
        this.tt_message=tmp;
      }
  
    }

    public hasSpecialTickets():boolean{
      return this.ticket.num_senior>0||this.ticket.num_child>0||this.ticket.num_infant>0||this.ticket.num_reduced>0;
    }

    public generateTicketcode():string{
      let code;

      let tmp = this.ticket.id*17;
      code=this.makePartialTicketcode(tmp,0);

      tmp=this.ticket.id*13;
      code += this.makePartialTicketcode(tmp,1);

      tmp=this.ticket.id*19;
      code += this.makePartialTicketcode(tmp,2);

      tmp=this.ticket.id*29;
      code += this.makePartialTicketcode(tmp,3);

      tmp=this.ticket.id*23;
      code += this.makePartialTicketcode(tmp,4);
      
      return code;
    }

    public makePartialTicketcode(number:number, position:number):string{
      if(number<100&&position===0){
        return '0'+number+'-';
      }
      else if(number<100&&position===1){
        return number+this.getLetter(number)+'-';
      }
      else if(number<100&&position===2){
        return number+'0'+'-';
      }
      else if(number<100&&position===3){
        return this.getLetter(number+11)+number+'-';
      }
      else if(number<100&&position===4){
        return '0'+number;
      }
      else if(number>999&&position<4){
        return this.toHex(number)+'-';
      }
      else if(number>999){
        return this.toHex(number);
      }
      else if(position<4){
        return number+'-';
      }
      else{
        return number+'';
      }
    }

    public getLetter(number:number):string{
      const letters='QWERTZUIOPASDFGHJKLYXCVBNM';
      while(number>25){
        number/=25;
      }
      return letters[Math.floor(number)];

    }

    public toHex(number:number):string{
      return number.toString(16).toUpperCase();
    }

    /*Nicht funktionierender qr code macher
    public async getQR():Promise<void>{
      try {
        this.ticketcode = this.generateTicketcode();
  
        // QR-Code generieren
        const qr_canvas = await qrCode.toCanvas(this.ticketcode, {
          width: 200, // Ändern Sie die Breite und Höhe nach Bedarf
          errorCorrectionLevel: 'H' // Fehlerkorrekturstufe, 'H' steht für High
        });
  
        // Das generierte QR-Code-Canvas-Element in das DOM einfügen
        if (this.qrContainer && this.qrContainer.nativeElement) {
          this.qrContainer.nativeElement.innerHTML = ''; // Zur Sicherheit das Container-Element leeren
          this.qrContainer.nativeElement.appendChild(qr_canvas);
          this.finished_loading = true; // Markieren Sie das Laden als abgeschlossen
        } else {
          console.error('Element "qrContainer" not found.');
        }
      } catch (err) {
        console.error(err);
      }
      /*try{
      const path='/assets/'+this.ticket.id+'.png';
      //const path= fs.path('.');
      const qr_buffer = await qrCode.toBuffer(this.ticketcode, {
        color: { dark: '#000000', light: '#00000000' },});
        fs.writeFileSync(path, qr_buffer);
        console.log(path);}
      
      catch(err){
        console.error(err);
        return;
      }
    }*/

    public goToBuy():void{
      this.router.navigate(['events', this.event.id, 'payment']);
    }

    public goToDetails():void{
      this.router.navigate(['events', this.event.id]);
    }

}
