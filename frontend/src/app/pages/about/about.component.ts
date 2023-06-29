import { Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AboutService, AboutUsError } from 'src/app/services/about.service';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './about.component.html'
})

export class AboutComponent implements OnInit {
  public active = '';
  public mattes_info = AboutUsError;
  public bjarne_info = AboutUsError;
  public helen_info = AboutUsError;
  public annalena_info = AboutUsError;
  public arissa_info = AboutUsError;
  public finished_loading = false;

  constructor(private aboutService: AboutService, public loginService: LoginService) { }

  public async ngOnInit(): Promise<void> {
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
    this.finished_loading = true;
  }
}