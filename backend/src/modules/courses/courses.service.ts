import { Injectable, Inject } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class CoursesService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async getUserCourses(userId?: number) {
    if (!userId) {
      return this.prisma.course.findMany({ where: { access: 'public' } })
    }
    const relations = await this.prisma.usersCourses.findMany({ where: { userId }, include: { course: true } })
    return relations.map(r => r.course)
  }

  async getCourse(id: number) {
    return this.prisma.course.findUnique({ where: { id }, include: { materials: true } })
  }

  async createCourse(data: any) {
    const { name, author, access } = data
    return this.prisma.course.create({ data: { name, author, access } })
  }

  async updateCourse(id: number, data: any) {
    const { name, access } = data
    return this.prisma.course.update({ where: { id }, data: { name, access } })
  }

  async deleteCourse(id: number) {
    await this.prisma.course.delete({ where: { id } })
    return { ok: true }
  }

  // materials
  async getMaterials(courseId: number) {
    return this.prisma.courseMaterial.findMany({ where: { courseId } })
  }

  async getMaterial(materialId: number) {
    return this.prisma.courseMaterial.findUnique({ where: { UniqueID: materialId } })
  }

  async createMaterial(courseId: number, data: any) {
    const { content, type, name } = data
    return this.prisma.courseMaterial.create({ data: { content, type, name, courseId } })
  }

  async updateMaterial(materialId: number, data: any) {
    const { content, type, name } = data
    return this.prisma.courseMaterial.update({ where: { UniqueID: materialId }, data: { content, type, name } })
  }

  async deleteMaterial(materialId: number) {
    await this.prisma.courseMaterial.delete({ where: { UniqueID: materialId } })
    return { ok: true }
  }

  async createCheckpoint(courseId: number, data: any) {
    const { userId, points } = data
    const rel = await this.prisma.usersCourses.findUnique({ where: { userId_courseId: { userId, courseId } } }).catch(() => null)
    if (!rel) throw new Error('User not enrolled')
    return this.prisma.checkpoint.create({ data: { userCourseId: rel.UniqueID, points: points || 0 } })
  }
}
