import { NgModule, inject } from '@angular/core';
import { Router, RouterModule, Routes } from '@angular/router';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';
import { firstValueFrom } from 'rxjs';
import { NgxStarsModule } from 'ngx-stars';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatTabsModule } from '@angular/material/tabs';

import { RootComponent } from './pages/root/root.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AboutComponent } from './pages/about/about.component';
import { ProfileComponent } from './pages/profile_pages//profile/profile.component';
import { EditProfileComponent } from './pages/profile_pages/edit-profile/edit-profile.component';
import { MapComponent } from './pages/map/map.component';
import { EventsComponent } from './pages/event_pages/events/events.component';
import { DetailsComponent } from './pages/details/details.component';
import { EventPaymentComponent } from './pages/event_pages/event-payment/event-payment.component';
import { EventSystemsComponent } from './pages/event_pages/event-systems/event-systems.component';
import { EventSuccessComponent } from './pages/event_pages/event-success/event-success.component';
import { TicketComponent } from './pages/tickets/tickets.component';
import { CommentsComponent } from './pages/comments/comments.component';
import { TodoComponent } from './pages/todo/todo.component';

import { NavigationBarComponent } from './components/navigation-bar/navigation-bar.component';
import { UserInputComponent } from './components/input_components/user-input/user-input.component';
import { NameInputComponent } from './components/input_components/name-input/name-input.component';
import { AddressInputComponent } from './components/input_components/address-input/address-input.component';
import { LoginInputComponent } from './components/input_components/login-input/login-input.component';
import { BackButtonComponent } from './components/back-button/back-button.component';
import { AboutUsComponent } from './components/about-us/about-us.component';
import { DateAndPriceComponent } from './components/date-and-price/date-and-price.component';
import { LocationMapComponent } from './components/location-map/location-map.component';
import { LoadingWheelComponent } from './components/loading-wheel/loading-wheel.component';
import { CheckboxInputComponent } from './components/input_components/checkbox-input/checkbox-input.component';
import { RatingDialogComponent } from './components/rating-dialog/rating-dialog.component';
import { FilterBottomSheetComponent } from './components/filter-bottomsheet/filter-bottomsheet.component';

import { LoginService } from './services/login.service';
import { RatingDialogComponent } from './components/rating-dialog/rating-dialog.component';
import { FilterBottomsheetComponent } from './pages/event_pages/filter-bottomsheet/filter-bottomsheet.component';
import { CommentBoxComponent } from './components/comment-box/comment-box.component';
import { ProfileOverviewComponent } from './pages/profile_pages/profile-overview/profile-overview.component';
import { MyCommentsComponent } from './pages/profile_pages/my-comments/my-comments.component';
import { TicketsDetailsComponent } from './pages/tickets-details/tickets-details.component';
import { QRCodeModule } from 'angularx-qrcode';
/**
 * This Login Guard checks if user is authentificated, if not it tries to get them authenticated
 * If everything fails, pages having the Login Guard can't be accessed
 * -> Navigating to login page
 * @returns boolean
 */
const loginGuard = async (): Promise<boolean> => {
    const loginService = inject(LoginService);
    const router = inject(Router);
    if (loginService.auth_checked && loginService.logged_in) {
        return true;
    }

    try {
        await firstValueFrom(loginService.checkAuth());
        return true;
    }
    catch (error) {
        router.navigate(['/login']);
        return false;
    }
};

/**
 * This Not-Logged-In Guard checks if user is authentificated, if not it tries to get them authenticated
 * If anything works, pages having the Not-Logged-In Guard can't be accessed
 * -> Navigating to map page
 * @returns boolean
 */
const notlogged_inGuard = async (): Promise<boolean> => {
    const loginService = inject(LoginService);
    const router = inject(Router);
    if (loginService.auth_checked && loginService.logged_in) {
        router.navigate(['/map']);
        return false;
    }
    try {
        await firstValueFrom(loginService.checkAuth());
        router.navigate(['/map']);
        return false;
    }
    catch (error) {
        return true;
    }
};

const routes: Routes = [
    // These two pages aren't accessible when authenticated
    { path: 'login', component: LoginComponent, canActivate: [notlogged_inGuard] },
    { path: 'register', component: RegisterComponent, canActivate: [notlogged_inGuard] },

    // Can always be accessed
    { path: 'about', component: AboutComponent },

    // Everything else can only be accessed when authenticated
    { path: 'profile', component: ProfileOverviewComponent, canActivate: [loginGuard] },
    { path: 'profile/name', component: EditProfileComponent, canActivate: [loginGuard] },
    { path: 'profile/address', component: EditProfileComponent, canActivate: [loginGuard] },
    { path: 'profile/password', component: EditProfileComponent, canActivate: [loginGuard] },

    { path: 'map', component: MapComponent, canActivate: [loginGuard] },
    { path: 'map/:name', component: DetailsComponent, canActivate: [loginGuard] },
    { path: 'map/:name/comments', component: CommentsComponent, canActivate: [loginGuard] },

    { path: 'events', component: EventsComponent, canActivate: [loginGuard] },
    { path: 'events/:id', component: DetailsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/comments', component: CommentsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment', component: EventPaymentComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/bachelorcard', component: EventSystemsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/hcipal', component: EventSystemsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/swpsafe', component: EventSystemsComponent, canActivate: [loginGuard] },
    { path: 'events/:id/payment/success', component: EventSuccessComponent, canActivate: [loginGuard] },

    { path: 'tickets', component: TicketComponent, canActivate: [loginGuard] },
    { path: 'tickets/:id', component: TicketsDetailsComponent, canActivate: [loginGuard] },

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
        MapComponent,
        EventsComponent,
        EventPaymentComponent,
        EventSuccessComponent,
        TicketComponent,
        TodoComponent,
        NavigationBarComponent,
        UserInputComponent,
        AddressInputComponent,
        LoginInputComponent,
        BackButtonComponent,
        AboutUsComponent,
        DateAndPriceComponent,
        LocationMapComponent,
        LoadingWheelComponent,
        NameInputComponent,
        EditProfileComponent,
        EventSystemsComponent,
        DetailsComponent,
        CommentsComponent,
        CheckboxInputComponent,
        RatingDialogComponent,
        FilterBottomsheetComponent,
        CommentBoxComponent,
        ProfileOverviewComponent,
        MyCommentsComponent,
        TicketsDetailsComponent
    ],
    imports: [
        RouterModule.forRoot(routes),
        BrowserModule,
        BrowserAnimationsModule,
        HttpClientModule,
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatBottomSheetModule,
        MatChipsModule,
        MatSelectModule,
        MatDialogModule,
        MatSlideToggleModule,
        MatSnackBarModule,
        MatSliderModule,
        MatTabsModule,
        MatDatepickerModule,
        MatNativeDateModule,
        LeafletModule,
        NgxStarsModule,
        FontAwesomeModule,
        QRCodeModule

    ],
    providers: [HttpClientModule],
    bootstrap: [RootComponent]
})

export class AppModule { }