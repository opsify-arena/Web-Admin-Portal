import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AppGlobals } from './app.global';
import { LoginComponent } from './common/login/login-component/login-component';

@NgModule({
  declarations: [
    App, 
    LoginComponent
  ],
  imports: [BrowserModule, FormsModule, AppRoutingModule],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), AppGlobals],
  bootstrap: [App],
})
export class AppModule {}
