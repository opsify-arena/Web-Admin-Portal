import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppGlobals } from './app.global';


@Injectable({
  providedIn: 'root'
})

export class DbinteceptorService {

    private url:any='';
    // private _login: string;

      constructor(private http: HttpClient, private _global: AppGlobals) { 
        debugger
          this.url = ((this._global.isLocalApp) ? this._global.localAppUrl : this._global.baseAppUrl)
       
        // //   this._login = '${this.url}/api/auth/login';
        //   this.url= this._global.localAppUrl;
    }
    
    
    private _login = this.url +"/api/auth/login";

    // console.log('Login API URL:', this._login);
    
        login(body: any) {

            console.log('Base URL:', this._global.localAppUrl);
            console.log('Login URL:', this.url);
            console.log('Login this._login:', this._login);
            console.log('Request body:', body);
            return this.http.post<any>(this._login, body, {
                
            observe: 'body',
            withCredentials: false,
            headers: new HttpHeaders({
                'Content-Type': 'application/json',
                'Accept': '*/*'
            })
            })
        }






}
