import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TicketService, TicketModel } from 'src/app/services/tickets.service';
import { DetailsService, EventError } from 'src/app/services/details.service';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './event-success.component.html',
  styleUrls: ['./event-success.component.css']
})

export class EventSuccessComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;
  public infos?: TicketModel[];
  public infosEmpty = false;

  constructor(private router: Router, private loginService: LoginService, private ticketService: TicketService, private route: ActivatedRoute, private detailsService: DetailsService) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: async (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.finished_loading = true;
        const tickets = await firstValueFrom(this.ticketService.getUserTickets());
        if (JSON.parse(JSON.stringify(tickets))[0] === undefined) {
            console.log('serverInfo undefined');
            this.infosEmpty = true;
            this.finished_loading = true;
            return;
        }
        let parsed_tickets: TicketModel[] = JSON.parse(JSON.stringify(tickets));
        this.infos = Array(0);
        parsed_tickets = parsed_tickets.sort((a, b) => a.event_id - b.event_id);
        let prev_id = parsed_tickets[0].event_id;
        let t_id = parsed_tickets[0].id;
        let adult_count = parsed_tickets[0].num_adult;
        let senior_count = parsed_tickets[0].num_senior;
        let child_count = parsed_tickets[0].num_child;
        let infant_count = parsed_tickets[0].num_infant;
        let reduced_count = parsed_tickets[0].num_reduced;
        for (let i = 1; i < parsed_tickets.length; i++) {
            if (parsed_tickets[i].event_id !== prev_id) {
                this.infos?.push({
                    picture: parsed_tickets[i - 1].picture,
                    event_id: parsed_tickets[i - 1].event_id,
                    title: parsed_tickets[i - 1].title,
                    start_date: parsed_tickets[i - 1].start_date,
                    end_date: parsed_tickets[i - 1].end_date,
                    id: t_id,
                    num_adult: adult_count,
                    num_senior: senior_count,
                    num_child: child_count,
                    num_infant: infant_count,
                    num_reduced: reduced_count
                });
                t_id = parsed_tickets[i].id;
                prev_id = parsed_tickets[i].event_id;
                adult_count = 0;
                senior_count = 0;
                child_count = 0;
                infant_count = 0;
                reduced_count = 0;
            }
            adult_count += parsed_tickets[i].num_adult;
            senior_count += parsed_tickets[i].num_senior;
            child_count += parsed_tickets[i].num_child;
            infant_count += parsed_tickets[i].num_infant;
            reduced_count += parsed_tickets[i].num_reduced;
        }
        this.infos?.push({
            picture: parsed_tickets[parsed_tickets.length - 1].picture,
            event_id: parsed_tickets[parsed_tickets.length - 1].event_id,
            title: parsed_tickets[parsed_tickets.length - 1].title,
            start_date: parsed_tickets[parsed_tickets.length - 1].start_date,
            end_date: parsed_tickets[parsed_tickets.length - 1].end_date,
            id: t_id,
            num_adult: adult_count,
            num_senior: senior_count,
            num_child: child_count,
            num_infant: infant_count,
            num_reduced: reduced_count
        });
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public goToTicket():void{
    if(this.infos!==undefined){
    for(const i of this.infos){
      if(i.event_id===this.event.id){
        const ticketString = JSON.stringify(i);
        localStorage.setItem('ticket', ticketString);
        this.router.navigate(['tickets', i.event_id]);
        break;
      }
    }}
    
  }
}