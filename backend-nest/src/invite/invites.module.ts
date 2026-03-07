import { Module } from "@nestjs/common";
import { PrismaModule } from "src/prisma/prisma.module";
import { InvitesService } from "./invite.service";
import { InvitesController } from './invite.controller';

@Module({
    imports: [PrismaModule],
    providers: [InvitesService],
    controllers: [InvitesController]
})
export class InvitesModule{
    
}