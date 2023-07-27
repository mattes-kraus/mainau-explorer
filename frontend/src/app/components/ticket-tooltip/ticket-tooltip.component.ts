import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-ticket-tooltip',
  templateUrl: './ticket-tooltip.component.html'
})

export class TicketTooltipComponent implements OnInit {
  text = '';

  @Input()
  type = '';

  @Input()
  open = false;

  ngOnInit(): void {
    switch (this.type) {
      case 'adult':
        this.text = 'Als Erwachsen gelten alle Personen, die keinen Sonderregularien entsprechen.';
        break;
      case 'senior':
        this.text = 'Als Senioren gelten Personen, die in der Rente und/oder über 64 Jahre alt sind.';
        break;
      case 'child':
        this.text = 'Als Kind gelten Personen im Alter zwischen 4 und 14 Jahren.';
        break;
      case 'toddler':
        this.text = 'Als Kleinkind gelten Personen im Alter zwischen 0 und 3 Jahren.';
        break;
      case 'reduced':
        this.text = 'Als ermäßigte Personen gelten Schüler, Auszubildende, Vollzeitstudierende und Menschen ab einem Grad der Behinderung von 80.';
        break;
      default:
        this.text = '';
        break;
    }
  }
}
