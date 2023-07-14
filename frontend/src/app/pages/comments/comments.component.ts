import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ProfileService, UserModel, UserError } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommentModel } from 'src/app/models/comment';

@Component({
    selector: 'app-details',
    templateUrl: './comments.component.html',
    styleUrls: ['./comments.component.css']
})

export class CommentsComponent implements OnInit {
    private numberRegex = /^[0-9]+$/;
    public is_event = false;
    public event = EventError;
    public location = LocationError;
    public finished_loading = false;
    public comments?: CommentModel[] = [];
    public userNames: string[] = [];


    constructor(private route: ActivatedRoute, public detailsService: DetailsService, public profileService: ProfileService, private sanitizer: DomSanitizer,
        public dialog: MatDialog, public snackBar: MatSnackBar, public router: Router) { }


    public async ngOnInit(): Promise<void> {
        this.route.url.subscribe(urlSegments => {
            this.is_event = this.numberRegex.test(urlSegments[urlSegments.length - 2].path);
        });

        if (this.is_event) {
            this.route.params.subscribe(params => {
                this.event = JSON.parse(JSON.stringify(params));
            });
            this.event = await firstValueFrom(this.detailsService.getEventInfo(this.event.id));
        }

        this.is_event ? this.location.name = this.event.location :
            this.route.params.subscribe(params => {
                const loc = JSON.parse(JSON.stringify(params));
                this.location.name = loc.name.replace(/_/g, ' ').replace(/'/g, '&quot;');
            });

        this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name, -1));

        console.log('is_event: ' + this.is_event);
        console.log((this.is_event ? 'event-id: ' : 'location-id: ') + (this.is_event ? this.event.id : this.location.id));

        this.loadComments();

        if (this.comments) {
            this.userNames = new Array<string>(this.comments.length);
            for (let i = 0; i < this.comments.length; i++) {
                console.log(this.comments[i].comment);
            }
        }


        this.finished_loading = true;
    }

    public loadComments(): void {
        this.detailsService.getComment(this.is_event, (this.is_event ? this.event.id : this.location.id), true).subscribe((serverComments) => {
            this.comments = serverComments;
            this.comments.sort((a, b) => a.date < b.date ? 1 : (a.date > b.date ? -1 : 0));
            for (let i = 0; i < this.comments.length; i++) {
                this.comments[i].date = new Date(this.comments[i].date);
                this.comments[i].anonym ? this.userNames[i] = 'Anonym' : this.detailsService.getUserName(this.comments[i].email).subscribe((serverUser) => {
                    this.userNames[i] = serverUser.first_name + ' ' + serverUser.last_name;
                });
            }
        });
    }

    public getUserName(comment: CommentModel | undefined): string {
        if (comment) {
            if (comment.anonym) {
                return 'Anonym';
            } else {
                // [TODO] get user info and return name
                /*
                this.detailsService.getUserName(comment.email).subscribe((serverName) => {
                    const userName = serverName;
                    return userName;
                });
                */
                return comment.email;
            }
        }
        return 'error';
    }


}