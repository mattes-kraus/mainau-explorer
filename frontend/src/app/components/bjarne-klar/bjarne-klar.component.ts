import { Component, OnInit } from '@angular/core';
import { AboutService, NameInfo } from 'src/app/services/about.service';

@Component({
  selector: 'app-bjarne-klar',
  templateUrl: './bjarne-klar.component.html',
  styleUrls: ['./bjarne-klar.component.css']
})

export class BjarneKlarComponent implements OnInit{


  /* Hier müssen wir server anfrage stellen und in eienr variablen speichern */

  public name?: NameInfo;

  constructor(
    private aboutService: AboutService) {
    /** 
     *  Üblicherweise bleibt der Konstruktor von Komponenten in Angular leer. Der Constructor
     *  wird von Angular selbst aufgerufen. Den aboutService benutzen wir nachher um auf den Server zuzugreifen.
     */
  }


  ngOnInit(): void {
    this.aboutService.getBjarneKlarInfo().subscribe({
      next: (serverName) => {
        this.name = serverName;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.name = {
          firstName: 'Error!',
          lastName: 'Error!'
        };
      }
    });
  }
}
