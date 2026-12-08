import { Component, inject, input, output, signal } from '@angular/core';
import { IUploadedImage, UploadService } from '../../../services/upload-service';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.html',
  styleUrl: './image-upload.css',
})
export class ImageUpload {
  private uploadService = inject(UploadService)

  label = input('Image')
  folder = input('e-commerce')
  previewUrl = input('')
  uploaded = output<IUploadedImage>()

  uploading = signal(false)
  error = signal('')

  async onFileSelected (event:Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if(!file) return
    this.error.set('')
    this.uploading.set(true)
    try {
      const image = await this.uploadService.uploadImage(file,this.folder())
      this.uploaded.emit(image)
    } catch (err:any) {
      this.error.set(err?.message || 'Image upload failed, please try again')
    } finally {
      this.uploading.set(false)
      input.value = ''
    }
  }
}
