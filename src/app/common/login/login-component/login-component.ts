import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Component, inject, OnInit } from '@angular/core';
import { ToastService } from '../../../services/toast.service';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { DbinteceptorService } from '../../../dbinteceptor.service';
import { AppGlobals } from '../../../app.global';
import { HttpClient } from '@angular/common/http';
import { App } from '../../../app';
// import { AuthService } from '../../core/auth.service';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-login-component',
  standalone: false,
  styleUrl: './login-component.scss',
  templateUrl: './login-component.html',
})
export class LoginComponent implements OnInit {

  private toast = inject(ToastService);
  userId: any = "";
  password: any = "";
  error: any = "";
  showPassword = false;
  rememberMe = false;

  constructor(
    public app: App,
    private global: AppGlobals,
    private dialog: MatDialog,
    private db: DbinteceptorService,
    private router: Router,
    private _cookie: CookieService,
    // private toast: ToastrService,

    private http: HttpClient
  ) {
    // this.clearFields();
  }
  ngOnInit(): void { }

  login() {
    if (this.userId == "" || this.password == "") {
      this.error = "Please enter login and password";
      this.toast.warning(this.error);
      return;
    }
    this.error = "";
    var data = {
      "Login": this.userId,
      "Password": this.password
    }

    this.db.login(data).subscribe(
      (res) => {
        console.log(res.message, "AAAAAAAAAAAA");
        if (res.message == "Login successful") {

          this.toast.success("Login successful");

          this._cookie.set('data', JSON.stringify(res));
          this._cookie.set('token', res.token);
          this._cookie.set('userId', res.user.id);
          this._cookie.set('userName', res.user.name);
          this._cookie.set('email', res.user.email);
          this._cookie.set('mobile', res.user.mobile);
          this._cookie.set('role', res.user.role);

          this.router.navigate(['/dashboard']);


        } else {
          this.toast.error(res.message);
        }
        // this.response = {
        //   access_token: res.access_token,
        //   expires_in: res.expires_in,
        //   refresh_token: res.refresh_token,
        //   fullName: res.fullName,
        //   lastLogin: res.lastLogin,

        // };
      })
  }


}