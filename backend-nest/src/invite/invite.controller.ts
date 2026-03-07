import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { InvitesService } from './invite.service';
import { CreateInviteDTO } from './dto/create-invite-dto';
import { UpdateInviteDTO } from './dto/update-invite-dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('invite')
export class InvitesController {
    constructor(private readonly invitesService : InvitesService) {}
    /**
     * Endpoint returns the course id of specified invite code
     * @param code invite code
     */
    @Get('code/:code/course_id')
    async redirect(
        @Param('code') code : string
    ) {
        const courseId = await this.invitesService.getCourseIdFromInvite(code);
        return courseId
    }

    /**
     * Endpoint returns details of invites for management purposes.
     * Since it allows you to get invites valid for the course, only users with correct permission can access it
     * @param course_id id of the course
     * @returns Management details for course's invites
     */

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('by_course/:course_id')
    async getManagementDetails(
        @Param('course_id') course_id : number,
        @Req() req
    ) {
        const user = req.user.userId as number;
        return await this.invitesService.getInvitesByCourseId(course_id, user);
    }

    /**
     * Returns all invites made by user
     * Since it uses JWT to determine who the user is, there is no need for additional arguments.
     * @returns Management details for invites created by the user
     */

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('by_me')
    async getMyInvites(
        @Req() req
    ){
        const userId = req.user.userId as number;
        return await this.invitesService.getInvitesByCreatorId(userId);
    }

    /**
     * Creates an invite. Only users with the right permissions can do it.
     * @param dto Create Invite DTO
     * @param req Contains JWT info
     * @returns Id of the created course
     */

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post()
    async createInvite(
        @Body() dto : CreateInviteDTO,
        @Req() req
    ){
        const userId = req.user.userId as number;
        return await this.invitesService.createInvite(userId, dto);
    }

    /**
     * Updates existing invite. Only users with the right permissions can do it.
     * @param inviteId Id of the invite. NOT THE CODE
     * @param dto Updated info
     * @param req Contains JWT info
     */

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Put(':id')
    async updateInvite(
        @Param('id') inviteId : number,
        @Body() dto : UpdateInviteDTO,
        @Req() req
    ){
        const userId = req.user.userId as number;
        await this.invitesService.updateInvite(userId, inviteId, dto);
    }

    /**
     * Deletes an invite. Only users with the right permissions can do it.
     * @param inviteId Id of the invite. NOT THE CODE
     * @param req Contains JWT info
     */

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    async deleteInvite(
        @Param('id') inviteId : number,
        @Req() req
    ){
        const userId = req.user.userId as number;
        await this.invitesService.deleteInvite(userId, inviteId)
    }

}
