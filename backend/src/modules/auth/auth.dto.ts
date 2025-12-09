export class RegisterDto {
  email: string
  name: string
  password: string
}

export class LoginDto {
  email?: string
  username?: string
  password: string
}
