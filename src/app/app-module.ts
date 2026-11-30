import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { MatDialogModule } from '@angular/material/dialog';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AppGlobals } from './app.global';
import { LoginComponent } from './common/login/login-component/login-component';
// import { ToastrService } from 'ngx-toastr';

@NgModule({
  declarations: [
    App,
    LoginComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    MatDialogModule,
  ],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), AppGlobals],
  bootstrap: [App],
})
export class AppModule {}
