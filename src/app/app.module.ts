import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { FormsModule } from '@angular/forms';
import { BryntumSchedulerProModule } from '@bryntum/schedulerpro-angular-thin';

@NgModule({
    declarations : [
        AppComponent
    ],
    imports      : [
        BrowserModule,
        BryntumSchedulerProModule,
        FormsModule
    ],
    providers    : [],
    bootstrap: [AppComponent]
})
export class AppModule {}
