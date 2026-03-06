import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('invite')
export class InvitesController {
    @Get("course")
    async getCourse() {

    }


}
