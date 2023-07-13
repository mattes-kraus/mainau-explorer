import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { RatingModel } from 'src/app/models/rating';
import { RatingDialogComponent } from 'src/app/components/rating-dialog/rating-dialog.component';
import { ProfileService, UserModel, UserError } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { CommentModel } from 'src/app/models/comment';

@Component({
  selector: 'app-details',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.css']
})

export class CommentsComponent implements OnInit {
    public finished_loading = false;


  constructor(private route: ActivatedRoute, public detailsService: DetailsService, public profileService: ProfileService, private sanitizer: DomSanitizer,
    public dialog: MatDialog, public snackBar: MatSnackBar, public router: Router) { }


  public async ngOnInit(): Promise<void> {
    
    this.finished_loading = true;
  }

 

}