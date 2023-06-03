import { Component, OnInit } from '@angular/core';
import { AboutService, AboutUsInfo } from 'src/app/services/about.service';

@Component({
  selector: 'app-helen-magel',
  templateUrl: './helen-magel.component.html'
})
export class HelenMagelComponent implements OnInit {
  public info?: AboutUsInfo;

  constructor(private aboutService: AboutService) { }

  ngOnInit(): void {
    this.aboutService.getHelenMagelInfo().subscribe({
      next: (val) => {
        this.info = val;
      },
      error: (err) => {
        console.error(err);
        this.info = {
          first_name: 'Error!', last_name: 'Error!', semester: 0, course: 'Error!',
          email: 'Error!'
        };
      }
    });
  }
}