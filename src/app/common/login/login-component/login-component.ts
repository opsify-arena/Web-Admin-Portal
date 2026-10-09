import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core'; 
import { FormsModule } from '@angular/forms'; 
import { Router } from '@angular/router'; 
// import { CookieService } from 'ngx-cookie-service';
import { DbinteceptorService } from '../../../dbinteceptor.service';
import { AppGlobals } from '../../../app.global';
import { HttpClient } from '@angular/common/http';
// import { AuthService } from '../../core/auth.service';
// import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login-component',
  standalone: false,
  styleUrl: './login-component.scss',
  templateUrl: './login-component.html',
})
export class LoginComponent implements OnInit {

  userId:any="";
  password:any="";
  error:any="";

  constructor(
    // public app: AppComponent,
    private global: AppGlobals,
    // private dialog: MatDialog,
    private db: DbinteceptorService,
    private router: Router,
    // private _cookie: CookieService,
    // private toast: ToastrService,
    private http: HttpClient
  ) {
    // this.clearFields();
  }
  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

  login(){
    if(this.login=="" || this.password==""){
      this.error="Please enter login and password";
      return;
    }

    var data = {
      "username": this.login,
      "password": this.password
    }
    
    this.db.login(data).subscribe(
        (res) => {
          if (res.message == "Login successful") {

            console.log("Login successful");
            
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