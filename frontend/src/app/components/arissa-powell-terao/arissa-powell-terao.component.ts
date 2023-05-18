import { Component, OnInit } from '@angular/core';
import { AboutService, NameInfo } from 'src/app/services/about.service';

@Component({
  selector: 'app-arissa-powell-terao',
  templateUrl: './arissa-powell-terao.component.html',
  styleUrls: ['./arissa-powell-terao.component.css']
})
export class ArissaPowellTeraoComponent implements OnInit {
  
  public arissa?: NameInfo;
  
  constructor(private aboutService: AboutService) {

  }

  ngOnInit(): void {
  
    this.aboutService.getArissaPowellTeraoInfo().subscribe( {
      // next: Unser Wert kam erfolgreich an!
      next: (serverName) => {
        this.arissa = serverName;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.arissa
        = {
          firstName: 'Error!',
          lastName: 'Error!'
        };
      }
      
    });
  }
}
