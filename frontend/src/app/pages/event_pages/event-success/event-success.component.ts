import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TicketService, TicketModel } from 'src/app/services/tickets.service';
import { DetailsService, EventError } from 'src/app/services/details.service';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { PaymentService } from 'src/app/services/payment.service';
import { TicketError } from 'src/app/models/ticket';

@Component({
  templateUrl: './event-success.component.html',
  styleUrls: ['./event-success.component.css']
})

export class EventSuccessComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;
  public ticket = TicketError;
  public infosEmpty = false;

  constructor(private payment: PaymentService, private router: Router, private loginService: LoginService, private ticketService: TicketService, private route: ActivatedRoute, private detailsService: DetailsService) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: async (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));

        const tickets = await firstValueFrom(this.ticketService.getUserTickets());
        if (JSON.parse(JSON.stringify(tickets))[0] === undefined) {
          console.log('serverInfo undefined');
          this.infosEmpty = true;
        }
        let parsed_tickets: TicketModel[] = JSON.parse(JSON.stringify(tickets));
        parsed_tickets = parsed_tickets.sort((a, b) => a.event_id - b.event_id);
        let prev_id = parsed_tickets[0].event_id;
        let adult_count = parsed_tickets[0].num_adult;
        let senior_count = parsed_tickets[0].num_senior;
        let child_count = parsed_tickets[0].num_child;
        let infant_count = parsed_tickets[0].num_infant;
        let reduced_count = parsed_tickets[0].num_reduced;
        for (let i = 1; i < parsed_tickets.length; i++) {
          if (parsed_tickets[i].event_id !== prev_id && prev_id === this.event.id) {
            this.ticket = {
              picture: parsed_tickets[i - 1].picture,
              event_id: parsed_tickets[i - 1].event_id,
              title: parsed_tickets[i - 1].title,
              start_date: parsed_tickets[i - 1].start_date,
              end_date: parsed_tickets[i - 1].end_date,
              id: parsed_tickets[i - 1].id,
              num_adult: adult_count,
              num_senior: senior_count,
              num_child: child_count,
              num_infant: infant_count,
              num_reduced: reduced_count
            };
            console.log('HERE' + this.ticket.id);
            break;
          }
          else if (parsed_tickets[i].event_id === prev_id && prev_id === this.event.id && i < parsed_tickets.length - 1) {
            adult_count += parsed_tickets[i].num_adult;
            senior_count += parsed_tickets[i].num_senior;
            child_count += parsed_tickets[i].num_child;
            infant_count += parsed_tickets[i].num_infant;
            reduced_count += parsed_tickets[i].num_reduced;
          }
          else if (parsed_tickets[i].event_id !== prev_id) {
            prev_id = parsed_tickets[i].event_id;
            adult_count = parsed_tickets[i].num_adult;
            senior_count = parsed_tickets[i].num_senior;
            child_count = parsed_tickets[i].num_child;
            infant_count = parsed_tickets[i].num_infant;
            reduced_count = parsed_tickets[i].num_reduced;
          }
          else if (i === parsed_tickets.length - 1 && parsed_tickets[i].event_id === prev_id && prev_id === this.event.id) {
            this.ticket = {
              picture: parsed_tickets[i].picture,
              event_id: parsed_tickets[i].event_id,
              title: parsed_tickets[i].title,
              start_date: parsed_tickets[i].start_date,
              end_date: parsed_tickets[i].end_date,
              id: parsed_tickets[i].id,
              num_adult: adult_count + parsed_tickets[i].num_adult,
              num_senior: senior_count + parsed_tickets[i].num_senior,
              num_child: child_count + parsed_tickets[i].num_child,
              num_infant: infant_count + parsed_tickets[i].num_infant,
              num_reduced: reduced_count + parsed_tickets[i].num_reduced
            };
            console.log('HERE' + this.ticket.id);
            break;
          }
          else if (i === parsed_tickets.length - 1 && parsed_tickets[i].event_id === this.event.id) {
            this.ticket = parsed_tickets[i];
            console.log('HERE' + this.ticket.id);
            break;
          }
        }
        this.finished_loading = true;
        this.payment.amount = [0, 0, 0, 0, 0];
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public goToTicket(): void {
    const ticketString = JSON.stringify(this.ticket);
    localStorage.setItem('ticket', ticketString);
    this.router.navigate(['tickets', this.ticket.event_id]);
  }
}