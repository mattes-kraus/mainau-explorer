import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { TicketService, Tickets, Events } from 'src/app/services/tickets.service';
import { BrowserModule } from '@angular/platform-browser';

@Component({
    templateUrl: './tickets.component.html',
    styleUrls: ['./tickets.component.css']
})
export class TicketComponent implements OnInit {

    public infos?: Tickets[];

    constructor(private router: Router, private loginService: LoginService, private ticketService: TicketService) { }

    ngOnInit(): void {
        console.log('LandingPage initialized!');
        console.log(new Date());

        this.ticketService.getUserTickets().subscribe({

            // next: Der Wert kam erfolgreich an!
            next: (serverInfo) => {
                console.log(serverInfo);
                console.log(JSON.parse(JSON.stringify(serverInfo))[0]);
                let events: Events[] = JSON.parse(JSON.stringify(serverInfo));

                //const counts : {[id: number]: number} = {};
                //events.forEach(x => { counts[x.id] = (counts[x.id] || 0) + 1; });

                this.infos = Array(0);

                events = events.sort((a, b) => a.id - b.id);

                let count = 1;
                let prev_id = events[0].id;
                for (let i = 1; i < events.length; i++) {
                    if (events[i].id !== prev_id) {
                        this.infos?.push({
                            picture: events[i-1].picture,
                            amount: count,
                            title: events[i-1].title,
                            start_date: events[i-1].start_date,
                            end_date: events[i-1].end_date
                        });
                        prev_id = events[i].id;
                        count = 0;
                    } 
                    count++;
                }
                this.infos?.push({
                    picture: events[events.length-1].picture,
                    amount: count,
                    title: events[events.length-1].title,
                    start_date: events[events.length-1].start_date,
                    end_date: events[events.length-1].end_date
                });


                //this.info = serverInfo;
                console.log(this.infos);
                // This should probably be done in html, not here (also problem with ng-content):
                /*
                const container = document.getElementById('container');
                if (container !== null) {
                    this.infos.forEach(info => {
                        const child = document.createElement('div');
                        child.className = 'ticket'; // does not work because of ng-content
                        child.innerHTML = info.title ;
                        container.appendChild(child);
                    });
                }
                */
                



            },
            error: (err) => {
                console.error(err);

                this.infos
                    = [{
                        picture: 'error',
                        amount: 0,
                        title: 'error',
                        start_date: new Date(),
                        end_date: new Date()
                    }];

            }            

        });

    }

    logout(): void {
        this.loginService.logout().subscribe({
            next: () => {
                this.router.navigateByUrl('/login');
            }
        });
    }

  

}