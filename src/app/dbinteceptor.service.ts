import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { AppGlobals } from './app.global';
import { SKIP_HTTP_ERROR_TOAST } from './interceptors/http-toast.interceptor';
import { CreateRoleRequest, UpdateRoleRequest } from './models/role.model';

@Injectable({
  providedIn: 'root',
})
export class DbinteceptorService {
  private url: string = 'https://localhost:62330';
  private cookie = inject(CookieService);

  constructor(
    private http: HttpClient,
    private _global: AppGlobals,
  ) { }

  private _login = this.url + '/api/auth/login';
  private _roles = this.url + '/api/roles';

  private getAuthToken(): string {
    const directToken = this.cookie.get('token');
    if (directToken) {
      return directToken;
    }

    const rawData = this.cookie.get('data');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        return parsed?.token || parsed?.access_token || '';
      } catch {
        return '';
      }
    }

    return '';
  }

  private getHeaders(includeAuth = true): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: '*/*',
    });

    if (includeAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  private getRolesRequestContext(): HttpContext {
    return new HttpContext().set(SKIP_HTTP_ERROR_TOAST, true);
  }

  login(body: any): Observable<any> {
    console.log('Base URL:', this._global.localAppUrl);
    console.log('Login URL:', this.url);
    console.log('Login this._login:', this._login);
    console.log('Request body:', body);
    return this.http.post<any>(this._login, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(false),
    });
  }

  getRoles(): Observable<any> {
    return this.http.get<any>(this._roles, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getRolesRequestContext(),
    });
  }

  getRoleById(id: number): Observable<any> {
    return this.http.get<any>(`${this._roles}/${id}`, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getRolesRequestContext(),
    });
  }

  createRole(body: CreateRoleRequest): Observable<any> {
    return this.http.post<any>(this._roles, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getRolesRequestContext(),
    });
  }

  updateRole(id: number, body: UpdateRoleRequest): Observable<any> {
    return this.http.put<any>(`${this._roles}/${id}`, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getRolesRequestContext(),
    });
  }
}
