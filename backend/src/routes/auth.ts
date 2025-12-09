import { Router } from 'express'
import prisma from '../prisma'
import bcrypt from 'bcrypt'

const router = Router()

/**
 * POST /auth/register
 * Body: { email, name, password }
 * Registers a new user (password hashed)
 */
router.post('/register', async (req, res) => {
  const { email, name, password } = req.body
  if (!email || !name || !password) return res.status(400).json({ error: 'Missing fields' })
  try {
    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) return res.status(409).json({ error: 'Email already registered' })
    const hashed = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({ data: { email, name, password: hashed } })
    // Do not return password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _p, ...safe } = user as any
    res.json(safe)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

/**
 * POST /auth/login
 * Body: { email, password }
 * Returns user without password if credentials valid
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' })
  try {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _p, ...safe } = user as any
    res.json(safe)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// This file was removed; auth moved to NestJS module.
export {}
