export interface IUserImage {
  url : string ,
  public_id ?: string
}

export interface IUser {
  _id : string ,
  name : string ,
  email : string ,
  password : string ,
  image : IUserImage ,
  role : string ,
  createdAt : string ,
  updatedAt : string ,
  confirmOTP : string ,
  resetToken : string
}
