import { Component, OnInit } from '@angular/core';
import { AboutService, NameInfo } from 'src/app/services/about.service';

@Component({
  selector: 'app-mattes-kraus',
  templateUrl: './mattes-kraus.component.html',
  styleUrls: ['./mattes-kraus.component.css']
})

/* Hier müssen wir server anfrage stellen und in eienr variablen speichern */
export class MattesKrausComponent implements OnInit{
  public mattesName?: NameInfo;

  constructor(
    private aboutService: AboutService) {
      /** 
       *  Üblicherweise bleibt der Konstruktor von Komponenten in Angular leer. Der Constructor
       *  wird von Angular selbst aufgerufen. Den aboutService benutzen wir nachher um auf den Server zuzugreifen.
       */
  }

  
  ngOnInit(): void {
    this.aboutService.getMattesKrausInfo().subscribe({
      // next: Unser Wert kam erfolgreich an! Deshalb nehmen wir den Namen aus dem Server und packen ihn in unsere variable, auf die das
      // html dokument mattes-kraus.html Zugriff hat
      next: (serverName) => {
        this.mattesName = serverName;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.mattesName = {
          firstName: 'Error!',
          lastName: 'Error!'
        };
      }
  });
  }
}
