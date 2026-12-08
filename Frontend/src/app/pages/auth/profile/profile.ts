import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth-service';
import { IUser, IUserImage } from '../../../models/iuser';
import { Router } from '@angular/router';
import { ImageUpload } from '../../../components/global/image-upload/image-upload';
import { IUploadedImage } from '../../../services/upload-service';
import { PageSection } from '../../../components/global/page-section/page-section';
import { toast } from 'ngx-sonner';

@Component({
  imports: [ImageUpload, PageSection, DatePipe, RouterLink],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  ngOnInit(): void {
    const fetch = async () => {
      try {
        const res = await this.authService.getMe()
        this.user.set(res.data)
      } catch (error:any) {
        this.error.set(error?.error?.message || 'We could not load your account details')
      } finally {
        this.loading.set(false)
      }
    }
    fetch ()
  }
  authService = inject(AuthService)
  user = signal<IUser | undefined>(undefined)
  loading = signal(true)
  error = signal('')
  router = inject(Router)

  isAdmin = computed(() => this.user()?.role === 'admin')

  // Users created before images became an object still store a plain url.
  imageUrl (image?:IUserImage | string) {
    if(!image) return ''
    return typeof image === 'string' ? image : image.url
  }

  initials () {
    return (this.user()?.name || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0,2)
      .map(part => part[0]?.toUpperCase())
      .join('')
  }

  async onImageUploaded (image:IUploadedImage) {
    const current = this.user()
    if(!current) return
    try {
      await this.authService.updateImage(current._id,image)
      this.user.set({...current , image})
      toast.success('Profile photo updated')
    } catch (error:any) {
      toast.error(error?.error?.message || 'Could not save the new photo')
    }
  }

  logout () {
    this.authService.logout()
    this.router.navigateByUrl("/auth/login")
  }
}
