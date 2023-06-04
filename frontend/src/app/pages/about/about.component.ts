import { Component, OnInit } from '@angular/core';
import { AboutService, AboutUs, AboutUsError } from 'src/app/services/about.service';

@Component({
  templateUrl: './about.component.html'
})
export class AboutComponent implements OnInit {
  mattes_info: AboutUs;
  bjarne_info: AboutUs;
  helen_info: AboutUs;
  annalena_info: AboutUs;
  arissa_info: AboutUs;

  constructor(private aboutService: AboutService) {
    this.mattes_info = this.bjarne_info = this.helen_info = this.annalena_info = this.arissa_info = AboutUsError;
  }

  ngOnInit(): void {
    this.aboutService.getMattesKrausInfo().subscribe({
      next: (val) => this.mattes_info = val
    });

    this.aboutService.getBjarneKlarInfo().subscribe({
      next: (val) => this.bjarne_info = val
    });

    this.aboutService.getHelenMagelInfo().subscribe({
      next: (val) => this.helen_info = val
    });

    this.aboutService.getAnnalenaGerweckInfo().subscribe({
      next: (val) => this.annalena_info = val
    });

    this.aboutService.getArissaPowellTeraoInfo().subscribe({
      next: (val) => this.arissa_info = val
    });
  }
}