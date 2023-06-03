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
import { ProfileComponent } from './pages/profile_pages/profile/profile.component';
import { NameComponent } from './pages/profile_pages/name/name.component';
import { AddressComponent } from './pages/profile_pages/address/address.component';
import { PasswordComponent } from './pages/profile_pages/password/password.component';
import { MapComponent } from './pages/map_pages/map/map.component';

import { NavigationBarComponent } from './components/navigation-bar/navigation-bar.component';
import { UserInputComponent } from './components/user-input/user-input.component';
import { BackButtonComponent } from './components/back-button/back-button.component';
import { MattesKrausComponent } from './components/about_us/mattes-kraus/mattes-kraus.component';
import { BjarneKlarComponent } from './components/about_us/bjarne-klar/bjarne-klar.component';
import { HelenMagelComponent } from './components/about_us/helen-magel/helen-magel.component';
import { AnnalenaGerweckComponent } from './components/about_us/annalena-gerweck/annalena-gerweck.component';
import { ArissaPowellTeraoComponent } from './components/about_us/arissa-powell-terao/arissa-powell-terao.component';

import { LoginService } from './services/login.service';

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
        NavigationBarComponent,
        UserInputComponent,
        BackButtonComponent,
        MattesKrausComponent,
        BjarneKlarComponent,
        HelenMagelComponent,
        AnnalenaGerweckComponent,
        ArissaPowellTeraoComponent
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