import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { IUser, IUserImage } from '../models/iuser';
import { ApiResponse } from '../models/api-response';
import { firstValueFrom } from 'rxjs';

@Service()
export class AuthService {
  private _http = inject(HttpClient)

  apiLink = `https://e-commerce-summer-fzvj.vercel.app/auth`
  userLink = `https://e-commerce-summer-fzvj.vercel.app/users`
  id = signal("")
  resetToken = signal('')
  currentUser = signal<IUser | null>(null)

  // Reactive copy of the saved token, so the navbar, the home page and the
  // profile react the moment someone logs in or out.
  private _session = signal<string | null>(localStorage.getItem("token"))
  readonly session = this._session.asReadonly()
  readonly isLoggedIn = computed(() => !!this._session())

  async login (data:Pick<IUser , "email" | "password">) {
    return firstValueFrom(this._http.post(`${this.apiLink}/login`,data))
  }

  async signup (data:Pick<IUser , "email" | "password" | "name" | "image">) {
    return firstValueFrom(this._http.post(`${this.apiLink}/signup`,data))
  }

  async updateImage (id:string , image:IUserImage) {
    return firstValueFrom(this._http.patch(`${this.userLink}/${id}`,{image}))
  }

  async confirmEmail (data:Pick<IUser , "email" | "confirmOTP">) {
    return firstValueFrom(this._http.post(`${this.apiLink}/confirm-email`,data))
  }

  async forgetPassword (data:Pick<IUser , "email">) {
    return firstValueFrom(this._http.post(`${this.apiLink}/forget-password`,data))
  }

  async resetPassword (data:Pick<IUser , "password">) {
    return firstValueFrom(this._http.post(`${this.apiLink}/reset-password/${this.resetToken()}`,data))
  }

  getToken () {
    return localStorage.getItem("token")
  }

  saveToken (token:string) {
    localStorage.setItem("token", token)
    this._session.set(token)
  }

  logout () {
    localStorage.removeItem("token")
    this._session.set(null)
    this.currentUser.set(null)
  }

  getPayloadFromToken () {
    const token = this.getToken()
    if(!token) return null;
    try {
      const payload = token.split(".")[1]
      return JSON.parse(atob(payload))
    } catch  {
      return null
    }
  }

  async getMe () {
     return await firstValueFrom(this._http.get<ApiResponse<IUser>>(`${this.apiLink}/me`))
  }

}
