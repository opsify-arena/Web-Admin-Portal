import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';
import { NgxSonnerToaster } from 'ngx-sonner';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AppGlobals } from './app.global';
import { LoginComponent } from './common/login/login-component/login-component';
import { RolesComponent } from './pages/master/roles/roles-component/roles-component';
import { RoleDialogComponent } from './pages/master/roles/role-dialog-component/role-dialog-component';
import { UsersComponent } from './pages/master/users/users-component/users-component';
import { UserDialogComponent } from './pages/master/users/user-dialog-component/user-dialog-component';
import { httpToastInterceptor } from './interceptors/http-toast.interceptor';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    RolesComponent,
    RoleDialogComponent,
    UsersComponent,
    UserDialogComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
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
export class AppModule {}
