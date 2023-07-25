import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ProfileService } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommentModel } from 'src/app/models/comment';

@Component({
    selector: 'app-details',
    templateUrl: './comments.component.html',
    styleUrls: ['./comments.component.css']
})

export class CommentsComponent implements OnInit, AfterViewChecked {
    private number_regex = /^[0-9]+$/;
    private modify_comments = false;
    public is_event = false;
    public event = EventError;
    public location = LocationError;
    public finished_loading = false;
    public comments?: CommentModel[] = [];


    constructor(private route: ActivatedRoute, public detailsService: DetailsService, public profileService: ProfileService, private sanitizer: DomSanitizer,
        public dialog: MatDialog, public snackBar: MatSnackBar, public router: Router) { }


    public async ngOnInit(): Promise<void> {
        this.route.url.subscribe(urlSegments => {
            this.is_event = this.number_regex.test(urlSegments[urlSegments.length - 2].path);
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

        this.loadComments();

    }

    // For showing and hiding long comments
    public async ngAfterViewChecked(): Promise<void> {
        if (!this.modify_comments) {
            return;
        }

        const comment_divs = document.getElementsByClassName('comment-div');

        for (let i = 0; i < comment_divs.length; i++) {
            comment_divs[i].children[0].className = 'comment-expanded';
            const computed_style = getComputedStyle(comment_divs[i].children[0]);
            const line_height = parseFloat(computed_style.lineHeight);
            const height = parseFloat(computed_style.height);
            const amount_lines = Math.round(height / line_height);
            const more_element = comment_divs[i].children[1] as HTMLElement;
            if (amount_lines > 2) {
                comment_divs[i].children[0].className = 'comment-hidden';
                more_element.style.display = 'block';
            } else {
                comment_divs[i].children[0].className = 'comment-expanded';
                more_element.style.display = 'none';
            }
        }

        this.modify_comments = false;

    }

    public async loadComments(): Promise<void> {
        this.comments = await firstValueFrom(this.detailsService.getComment(this.is_event, (this.is_event ? this.event.id : this.location.id), true));

        this.comments.sort((a, b) => a.date < b.date ? 1 : (a.date > b.date ? -1 : 0));
        for (let i = 0; i < this.comments.length; i++) {
            this.comments[i].date = new Date(this.comments[i].date);
        }
        this.finished_loading = true;
        this.modify_comments = true;
    }

    public expand(more_ref: HTMLElement, comment_ref: HTMLElement): void {
        more_ref.style.display = 'none';
        comment_ref.className = 'comment-expanded';
    }


}