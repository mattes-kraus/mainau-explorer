import { Component, Input } from '@angular/core';
import { AboutUsError } from 'src/app/services/about.service';

@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.css']
})

export class AboutUsComponent {

  @Input()
  info = AboutUsError;
}