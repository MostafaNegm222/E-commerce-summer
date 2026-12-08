import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { PageSection } from '../../../components/global/page-section/page-section';
import { EmptyState } from '../../../components/global/empty-state/empty-state';
import { UserService } from '../../../services/user-service';
import { IUser, IUserImage } from '../../../models/iuser';

@Component({
  imports: [PageSection, EmptyState, FormsModule, DatePipe],
  selector: 'app-manage-users',
  styleUrl: './manage-users.css',
  templateUrl: './manage-users.html',
})
export class ManageUsers {

  userService = inject(UserService)

  emptyTitle () {
    const role = this.userService.role()
    if (role === 'admin') return 'No admin accounts'
    if (role === 'user') return 'No customer accounts'
    return 'No users to show'
  }

  emptyMessage () {
    const role = this.userService.role()
    if (role === 'admin') return 'No account has the admin role yet. Switch the filter to All accounts to see everyone.'
    if (role === 'user') return 'No account has the customer role yet. Switch the filter to All accounts to see everyone.'
    return 'Nobody has signed up yet. New accounts appear here after signup and email confirmation.'
  }

  // Users created before images became an object still store a plain url.
  imageUrl (image?:IUserImage | string) {
    if(!image) return ''
    return typeof image === 'string' ? image : image.url
  }

  initials (user:IUser) {
    return (user?.name || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0,2)
      .map(part => part[0]?.toUpperCase())
      .join('')
  }
}
