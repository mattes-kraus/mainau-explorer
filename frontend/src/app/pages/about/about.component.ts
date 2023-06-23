import { Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AboutService, AboutUs, AboutUsError } from 'src/app/services/about.service';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './about.component.html'
})
export class AboutComponent implements OnInit {
  active = '';
  mattes_info: AboutUs;
  bjarne_info: AboutUs;
  helen_info: AboutUs;
  annalena_info: AboutUs;
  arissa_info: AboutUs;

  constructor(private aboutService: AboutService, public loginService: LoginService) {
    this.mattes_info = this.bjarne_info = this.helen_info = this.annalena_info = this.arissa_info = AboutUsError;
  }

  async ngOnInit(): Promise<void> {
    if (!this.loginService.logged_in) {
      try {
        await firstValueFrom(this.loginService.checkAuth());
      }
      catch (error) {
      }
    }

    this.mattes_info = await firstValueFrom(this.aboutService.getMattesKrausInfo());

    this.bjarne_info = await firstValueFrom(this.aboutService.getBjarneKlarInfo());

    this.helen_info = await firstValueFrom(this.aboutService.getHelenMagelInfo());

    this.annalena_info = await firstValueFrom(this.aboutService.getAnnalenaGerweckInfo());

    this.arissa_info = await firstValueFrom(this.aboutService.getArissaPowellTeraoInfo());
  }
}