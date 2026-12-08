
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AppGlobals } from './app.global';
import { LoginComponent } from './common/login/login-component/login-component';
import { httpToastInterceptor } from './interceptors/http-toast.interceptor';
import { NgxSonnerToaster } from 'ngx-sonner';

@NgModule({
  declarations: [
    App,
    LoginComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    FormsModule,
    MatDialogModule,
    NgxSonnerToaster,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([httpToastInterceptor])),
    AppGlobals,
  ],
  bootstrap: [App],
})
export class AppModule { }
