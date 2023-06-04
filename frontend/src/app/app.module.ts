import { NgModule, inject } from '@angular/core';
import { Router, RouterModule, Routes } from '@angular/router';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';

import { RootComponent } from './pages/root/root.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AboutComponent } from './pages/about/about.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { NameComponent } from './pages/changeProfileData/name/name.component';
import { AddressComponent } from './pages/changeProfileData/address/address.component';
import { PasswordComponent } from './pages/changeProfileData/password/password.component';
import { MapComponent } from './pages/mapPage/map/map.component';
import { LocationDetailsComponent } from './pages/mapPage/location-details/location-details.component';
import { EventsComponent } from './pages/eventPage/events/events.component';
import { EventDetailsComponent } from './pages/eventPage/event-details/event-details.component';
import { EventPaymentComponent } from './pages/eventPage/event-payment/event-payment.component';
import { TodoComponent } from './pages/todo/todo.component';

import { NavigationBarComponent } from './components/navigation-bar/navigation-bar.component';
import { UserInputComponent } from './components/user-input/user-input.component';
import { BackButtonComponent } from './components/back-button/back-button.component';
import { AboutUsComponent } from './components/about-us/about-us.component';

import { LoginService } from './services/login.service';
import { MattesKrausComponent } from './components/mattes-kraus/mattes-kraus.component';
import { JonasSchmidtComponent } from './components/jonas-schmidt/jonas-schmidt.component';
import { BjarneKlarComponent } from './components/bjarne-klar/bjarne-klar.component';
import { HelenMagelComponent } from './components/helen-magel/helen-magel.component';
import { AnnalenaGerweckComponent } from './components/annalena-gerweck/annalena-gerweck.component';
import { ArissaPowellTeraoComponent } from './components/arissa-powell-terao/arissa-powell-terao.component';

import { LoginService } from './services/login.service';
import { EventBachelorcardComponent } from './pages/eventPage/event-bachelorcard/event-bachelorcard.component';
import { EventHcipalComponent } from './pages/eventPage/event-hcipal/event-hcipal.component';
import { EventSwpsafeComponent } from './pages/eventPage/event-swpsafe/event-swpsafe.component';
import { EventSuccessComponent } from './pages/eventPage/event-success/event-success.component';

/**
 * This Login Guard checks if user is authentificated, if not it tries to get them authenticated
 * If everything fails, pages having the Login Guard can't be accessed
 * -> Navigating to login page
 * @returns boolean
 */
const loginGuard = (): boolean => {
    const loginService = inject(LoginService);
    const router = inject(Router);
    if (loginService.auth_checked && loginService.logged_in) {
        return true;
    }
    loginService.checkAuth().subscribe({
        next: () => {
            return true;
        },
        error: () => {
            router.navigate(['/login']);
            return false;
        }
    });
    return true;
};

/**
 * This Not-Logged-In Guard checks if user is authentificated, if not it tries to get them authenticated
 * If anything works, pages having the Not-Logged-In Guard can't be accessed
 * -> Navigating to map page
 * @returns boolean
 */
const notlogged_inGuard = (): boolean => {
    const loginService = inject(LoginService);
    const router = inject(Router);
    if (loginService.auth_checked && loginService.logged_in) {
        router.navigate(['/map']);
        return false;
    }
    loginService.checkAuth().subscribe({
        next: () => {
            router.navigate(['/map']);
            return false;
        },
        error: () => {
            return true;
        }
    });
    return true;
};

const routes: Routes = [
    // These two pages aren't accessible when authenticated
    { path: 'login', component: LoginComponent, canActivate: [notlogged_inGuard] },
    { path: 'register', component: RegisterComponent, canActivate: [notlogged_inGuard] },

    // Can always be accessed
    { path: 'about', component: AboutComponent },

    // Everything else can only be accessed when authenticated
    { path: 'profile', component: ProfileComponent, canActivate: [loginGuard] },
    { path: 'profile/name', component: NameComponent, canActivate: [loginGuard] },
    { path: 'profile/address', component: AddressComponent, canActivate: [loginGuard] },
    { path: 'profile/password', component: PasswordComponent, canActivate: [loginGuard] },

    { path: 'map', component: MapComponent, canActivate: [loginGuard] },
    { path: 'map/:name', component: LocationDetailsComponent, canActivate: [loginGuard] },

    { path: 'events', component: EventsComponent, canActivate: [loginGuard] },
    { path: 'events/:id', component: EventDetailsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment', component: EventPaymentComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/bachelorcard', component: EventBachelorcardComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/hcipal', component: EventHcipalComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/swpsafe', component: EventSwpsafeComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/success', component: EventSuccessComponent, canActivate: [loginGuard] },

    { path: 'tickets', component: TodoComponent, canActivate: [loginGuard] },

    // This will redirect to map if the user is logged in, else the Login Guard will redirect to login
    { path: '**', redirectTo: '/map' }
];

@NgModule({
    declarations: [
        RootComponent,
        LoginComponent,
        RegisterComponent,
        AboutComponent,
        ProfileComponent,
        NameComponent,
        AddressComponent,
        PasswordComponent,
        MapComponent,
        LocationDetailsComponent,
        EventsComponent,
        EventDetailsComponent,
        EventPaymentComponent,
        TodoComponent,
        NavigationBarComponent,
        UserInputComponent,
        BackButtonComponent,
        AboutUsComponent
        MattesKrausComponent,
        JonasSchmidtComponent,
        BjarneKlarComponent,
        HelenMagelComponent,
        AnnalenaGerweckComponent,
        ArissaPowellTeraoComponent,
        EventBachelorcardComponent,
        EventHcipalComponent,
        EventSwpsafeComponent,
        EventSuccessComponent
    ],
    imports: [
        RouterModule.forRoot(routes),
        BrowserModule,
        BrowserAnimationsModule,
        HttpClientModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        LeafletModule
    ],
    providers: [HttpClientModule],
    bootstrap: [RootComponent]
})

export class AppModule { }