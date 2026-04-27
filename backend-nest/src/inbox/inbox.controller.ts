import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { InboxService } from './inbox.service';
import { SendQuestionDto } from './dto/send-question.dto';
import { ReplyMessageDto } from './dto/reply-message.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('inbox')
export class InboxController {
    constructor(private readonly inboxService: InboxService) {}

    /** GET /inbox — all messages for authenticated user */
    @Get()
    getInbox(@Req() req) {
        return this.inboxService.getInbox(req.user.userId);
    }

    /** GET /inbox/unread-count */
    @Get('unread-count')
    getUnreadCount(@Req() req) {
        return this.inboxService.getUnreadCount(req.user.userId);
    }

    /** POST /inbox/:id/read — mark single message as read */
    @Post(':id/read')
    markAsRead(@Param('id') id: string, @Req() req) {
        return this.inboxService.markAsRead(Number(id), req.user.userId);
    }

    /** POST /inbox/read-all — mark all messages as read */
    @Post('read-all')
    markAllAsRead(@Req() req) {
        return this.inboxService.markAllAsRead(req.user.userId);
    }

    /** POST /inbox/question/:courseId — user sends question to course author */
    @Post('question/:courseId')
    sendQuestion(
        @Param('courseId') courseId: string,
        @Body() dto: SendQuestionDto,
        @Req() req,
    ) {
        return this.inboxService.sendQuestion(
            Number(courseId),
            req.user.userId,
            dto.subject,
            dto.body,
        );
    }

    /** POST /inbox/:id/reply — reply to an existing message */
    @Post(':id/reply')
    sendReply(
        @Param('id') id: string,
        @Body() dto: ReplyMessageDto,
        @Req() req,
    ) {
        return this.inboxService.sendReply(Number(id), req.user.userId, dto.body);
    }
}
