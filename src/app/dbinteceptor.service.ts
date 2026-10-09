import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppGlobals } from './app.global';


@Injectable({
  providedIn: 'root'
})

export class DbinteceptorService {

    private url:string="";

      constructor(private http: HttpClient, private _global: AppGlobals) { 

      this.url = ((this._global.isLocalApp) ? this._global.localAppUrl : this._global.baseAppUrl)

      }

      private _login = this.url + 'api/auth/login';


        login(body: any) {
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
