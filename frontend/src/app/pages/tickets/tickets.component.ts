import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { LoginService } from 'src/app/services/login.service';
import { TicketService, TicketModel } from 'src/app/services/tickets.service';

@Component({
    templateUrl: './tickets.component.html',
    styleUrls: ['./tickets.component.css']
})

export class TicketComponent implements OnInit {
    public infos?: TicketModel[];
    public infosEmpty = false;
    public finished_loading = false;

    constructor(private router: Router, private loginService: LoginService, private ticketService: TicketService,
        public detailsService: DetailsService) { }

    public async ngOnInit(): Promise<void> {
        const tickets = await firstValueFrom(this.ticketService.getUserTickets());
        if (JSON.parse(JSON.stringify(tickets))[0] === undefined) {
            console.log('serverInfo undefined');
            this.infosEmpty = true;
            this.finished_loading = true;
            return;
        }
        let events: EventModel[] = JSON.parse(JSON.stringify(tickets));
        this.infos = Array(0);
        events = events.sort((a, b) => a.id - b.id);
        let count = 1;
        let prev_id = events[0].id;
        for (let i = 1; i < events.length; i++) {
            if (events[i].id !== prev_id) {
                this.infos?.push({
                    picture: events[i - 1].picture,
                    amount: count,
                    event_id: events[i - 1].id,
                    title: events[i - 1].title,
                    start_date: (events[i - 1].start_date),
                    end_date: events[i - 1].end_date
                });
                prev_id = events[i].id;
                count = 0;
            }
            count++;
        }
        this.infos?.push({
            picture: events[events.length - 1].picture,
            amount: count,
            event_id: events[events.length - 1].id,
            title: events[events.length - 1].title,
            start_date: events[events.length - 1].start_date,
            end_date: events[events.length - 1].end_date
        });
        this.finished_loading = true;
    }

    public goToDetail(id: number): void {
        this.router.navigate(['events', id]);
    }

    public logout(): void {
        this.loginService.logout().subscribe({
            next: () => this.router.navigateByUrl('/login')
        });
    }
}