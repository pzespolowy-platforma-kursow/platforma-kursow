import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StatisticsService {
      constructor(private prisma : PrismaService){}

      async getMostPopular(user :any){
        return await this.prisma.$queryRaw<any[]>`
            SELECT name, CAST(COUNT(*) AS varchar(10)) AS participators
            FROM "userscourses" 
            INNER JOIN "courses" ON id = courseid
            WHERE userscourses.courseid IN(
                SELECT id FROM courses
                WHERE author = ${user.userId}
            ) AND userscourses.userid <> ${user.userId}
            GROUP BY name
            ORDER BY COUNT(*) DESC
            LIMIT 5
        `;
      }
      async getCoursesRevenue(user: any){
        return await this.prisma.$queryRaw<any[]>`
            SELECT name, CAST(SUM(tokens) AS varchar(10)) AS revenue
            FROM "userscourses" 
            INNER JOIN "courses" ON id = courseid
            WHERE userscourses.courseid IN (
                SELECT id FROM courses
                WHERE author = ${user.userId}
            ) AND userscourses.userid <> ${user.userId}
            GROUP BY name
            ORDER BY SUM(tokens) DESC
            LIMIT 5
        `;
      }
    async getCoursesSummary(user: any){
        const totalRevenue = await this.prisma.$queryRaw<any[]>`
            SELECT CAST(SUM(tokens) AS varchar(10)) AS revenue
            FROM "userscourses" 
            INNER JOIN "courses" ON id = courseid
            WHERE userscourses.courseid IN (
                SELECT id FROM courses
                WHERE author = ${user.userId}
            ) AND userscourses.userid <> ${user.userId}`;

        const totalStudentsNumber = await this.prisma.$queryRaw<any[]>`
            SELECT CAST(COUNT(*) AS varchar(10)) AS participators
            FROM "userscourses" 
            INNER JOIN "courses" ON id = courseid
            WHERE userscourses.courseid IN (
                SELECT id FROM courses
                WHERE author = ${user.userId}
            ) AND userscourses.userid <> ${user.userId}`

        return {
            totalRevenue:totalRevenue[0].revenue,
            totalStudentsNumber:totalStudentsNumber[0].participators,
        }
    }
}