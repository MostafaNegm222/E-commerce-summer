import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface IUploadedImage {
  url : string ,
  public_id : string
}

interface UploadSignature {
  cloudName : string ,
  apiKey : string ,
  folder : string ,
  timestamp : number ,
  signature : string
}

@Service()
export class UploadService {
  private _http = inject(HttpClient)

  apiLink = `https://e-commerce-summer-fzvj.vercel.app/uploads`
  cloudinaryLink = `https://api.cloudinary.com/v1_1`

  // Ask the backend for a signed upload ticket, then send the file straight to
  // Cloudinary so the image never passes through our own server.
  async uploadImage (file:File , folder = 'e-commerce'):Promise<IUploadedImage> {
    const res = await firstValueFrom(this._http.post<{success:boolean , data:UploadSignature}>(`${this.apiLink}/signature`,{folder}))
    const ticket = res.data
    const body = new FormData()
    body.append('file',file)
    body.append('api_key',ticket.apiKey)
    body.append('timestamp',String(ticket.timestamp))
    body.append('folder',ticket.folder)
    body.append('signature',ticket.signature)
    const upload = await fetch(`${this.cloudinaryLink}/${ticket.cloudName}/image/upload`,{method:'POST',body})
    const result:any = await upload.json()
    if(!upload.ok) throw new Error(result?.error?.message || 'Image upload failed')
    return { url : result.secure_url , public_id : result.public_id }
  }
}
