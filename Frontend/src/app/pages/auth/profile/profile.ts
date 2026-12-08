import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../../services/auth-service';
import { IUser, IUserImage } from '../../../models/iuser';
import { Router } from '@angular/router';
import { ImageUpload } from '../../../components/global/image-upload/image-upload';
import { IUploadedImage } from '../../../services/upload-service';
import { toast } from 'ngx-sonner';

@Component({
  imports: [ImageUpload],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  ngOnInit(): void {
    const fetch = async () => {
      const res = await this.authService.getMe()
      this.user.set(res.data)
    }
    fetch ()
  }
  authService = inject(AuthService)
  user = signal<IUser | undefined>(undefined)
  router = inject(Router)

  // Users created before images became an object still store a plain url.
  imageUrl (image?:IUserImage | string) {
    if(!image) return ''
    return typeof image === 'string' ? image : image.url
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
