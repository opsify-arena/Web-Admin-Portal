import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { LoginComponent } from './common/login/login-component/login-component';
import { MatDialogModule } from '@angular/material/dialog';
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
    // ToastrService,
    
  ],
  providers: [provideBrowserGlobalErrorListeners(), AppModule],
  bootstrap: [App],
})
export class AppModule {}
