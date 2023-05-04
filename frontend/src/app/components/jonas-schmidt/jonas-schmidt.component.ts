import { Component, OnInit } from '@angular/core';
import { AboutService, NameInfo } from 'src/app/services/about.service';


@Component({
  selector: 'app-jonas-schmidt',
  templateUrl: './jonas-schmidt.component.html',
  styleUrls: ['./jonas-schmidt.component.css']
})
export class JonasSchmidtComponent  implements OnInit{
  /* Hier müssen wir server anfrage stellen und in eienr variablen speichern */

  public jonas?: NameInfo;

  constructor(
    private aboutService: AboutService) {
    /** 
     *  Üblicherweise bleibt der Konstruktor von Komponenten in Angular leer. Der Constructor
     *  wird von Angular selbst aufgerufen. Den aboutService benutzen wir nachher um auf den Server zuzugreifen.
     */
  }


  ngOnInit(): void {
    this.aboutService.getJonasSchmidtInfo().subscribe({
      next: (serverName) => {
        this.jonas = serverName;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.jonas = {
          firstName: 'Error!',
          lastName: 'Error!'
        };
      }
    });}
}
