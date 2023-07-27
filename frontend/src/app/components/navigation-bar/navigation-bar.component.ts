import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';

export interface NavigationEntry {
  icon: string;
  url: string;
  isActive?: boolean;
}

@Component({
  selector: 'app-navigation-bar',
  templateUrl: './navigation-bar.component.html',
  styleUrls: ['./navigation-bar.component.css']
})
export class NavigationBarComponent implements OnInit, OnDestroy {
  private routerSub = Subscription.EMPTY;
  public entries: NavigationEntry[] = [
    {
      icon: 'map',
      url: '/map',
      isActive: true
    },

    {
      icon: 'date_range',
      url: '/events'
    },

    {
      icon: 'local_activity',
      url: '/tickets'
    },

    {
      icon: 'person',
      url: '/profile'
    }
  ];

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.routerSub = this.router.events
      .subscribe((route) => {
        if (route instanceof NavigationEnd) {
          this.showActiveRoute(route.urlAfterRedirects);
        }
      });
    this.showActiveRoute(this.router.url);
  }

  ngOnDestroy(): void {
    this.routerSub.unsubscribe();
  }

  private showActiveRoute(url: string): void {
    for (const entry of this.entries) {
      entry.isActive = url.startsWith(entry.url);
    }
  }
}
