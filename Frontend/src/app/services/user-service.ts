import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { IUser } from '../models/iuser';

export interface UsersResponse {
  success : boolean ,
  usersCount : number ,
  results : number ,
  data : IUser[]
}

@Service()
export class UserService {
  private _http = inject(HttpClient)
  userLink = `https://e-commerce-summer-fzvj.vercel.app/users`

  // '' means every account, otherwise the role the admin picked.
  role = signal<'' | 'user' | 'admin'>('')

  users = httpResource<UsersResponse>(() => `${this.userLink}?limit=100${this.role() ? `&role=${this.role()}` : ``}`)
}
