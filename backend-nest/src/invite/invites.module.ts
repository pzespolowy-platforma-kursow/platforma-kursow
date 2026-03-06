import { Module } from "@nestjs/common";
import { PrismaModule } from "src/prisma/prisma.module";
import { InvitesService } from "./invite.service";
import { InvitesController } from './invite.controller';
import { CoursesController } from "src/courses/courses.controller";

@Module({
    imports: [PrismaModule, CoursesController],
    providers: [InvitesService],
    controllers: [InvitesController]
})
export class InvitesModule{
    
}