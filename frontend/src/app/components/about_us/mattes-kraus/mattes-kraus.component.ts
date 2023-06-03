import { Component, OnInit } from '@angular/core';
import { AboutService, AboutUsInfo } from 'src/app/services/about.service';

@Component({
  selector: 'app-mattes-kraus',
  templateUrl: './mattes-kraus.component.html'
})

export class MattesKrausComponent implements OnInit {
  public info?: AboutUsInfo;

  constructor(private aboutService: AboutService) { }

  ngOnInit(): void {
    this.aboutService.getMattesKrausInfo().subscribe({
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