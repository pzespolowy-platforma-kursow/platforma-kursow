import { Injectable, Inject } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt'

@Injectable()
export class AuthService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient, private jwtService: JwtService) {}

  async register(data: { email: string; name: string; password: string }) {
    const { email, name, password } = data
    if (!email || !name || !password) throw new Error('Missing fields')
    const exists = await this.prisma.user.findUnique({ where: { email } })
    if (exists) throw new Error('Email already registered')
    const hashed = await bcrypt.hash(password, 10)
    const user = await this.prisma.user.create({ data: { email, name, password: hashed } })
    const { password: _p, ...safe } = user as any
    const token = this.jwtService.sign({ sub: user.id, email: user.email })
    return { user: safe, token }
  }

  async login(data: { email?: string; username?: string; password: string }) {
    // support email or username field from frontend
    const email = data.email || data.username
    const { password } = data
    if (!email || !password) throw new Error('Missing fields')
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) throw new Error('Invalid credentials')
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) throw new Error('Invalid credentials')
    const { password: _p, ...safe } = user as any
    const token = this.jwtService.sign({ sub: user.id, email: user.email })
    return { user: safe, token }
  }
}
