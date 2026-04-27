import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const MESSAGE_SELECT = {
    uniqueid: true,
    type: true,
    subject: true,
    body: true,
    isRead: true,
    createdAt: true,
    relatedCourseId: true,
    parentMessageId: true,
    sender: { select: { id: true, name: true } },
    recipient: { select: { id: true, name: true } },
    relatedCourse: { select: { id: true, name: true } },
} as const;

@Injectable()
export class InboxService {
    constructor(private prisma: PrismaService) {}

    async getInbox(userId: number) {
        return this.prisma.inboxMessage.findMany({
            where: { recipientId: userId },
            select: MESSAGE_SELECT,
            orderBy: { createdAt: 'desc' },
        });
    }

    async getUnreadCount(userId: number) {
        const count = await this.prisma.inboxMessage.count({
            where: { recipientId: userId, isRead: false },
        });
        return { count };
    }

    async markAsRead(messageId: number, userId: number) {
        const message = await this.prisma.inboxMessage.findUnique({ where: { uniqueid: messageId } });
        if (!message) throw new NotFoundException('Message not found');
        if (message.recipientId !== userId) throw new ForbiddenException();

        return this.prisma.inboxMessage.update({
            where: { uniqueid: messageId },
            data: { isRead: true },
            select: MESSAGE_SELECT,
        });
    }

    async markAllAsRead(userId: number) {
        await this.prisma.inboxMessage.updateMany({
            where: { recipientId: userId, isRead: false },
            data: { isRead: true },
        });
        return { success: true };
    }

    async sendQuestion(courseId: number, senderUserId: number, subject: string, body: string) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
            select: { id: true, name: true, author: true },
        });
        if (!course) throw new NotFoundException('Course not found');

        const sender = await this.prisma.users.findUnique({
            where: { id: senderUserId },
            select: { name: true },
        });

        return this.prisma.inboxMessage.create({
            data: {
                recipientId: course.author,
                senderId: senderUserId,
                type: 'question',
                subject,
                body,
                relatedCourseId: courseId,
            },
            select: MESSAGE_SELECT,
        });
    }

    async sendReply(parentMessageId: number, senderUserId: number, body: string) {
        const parent = await this.prisma.inboxMessage.findUnique({
            where: { uniqueid: parentMessageId },
            select: {
                uniqueid: true,
                recipientId: true,
                senderId: true,
                relatedCourseId: true,
                subject: true,
                type: true,
            },
        });
        if (!parent) throw new NotFoundException('Message not found');
        // only recipient of the original message (the author who received a question) can reply
        if (parent.recipientId !== senderUserId) throw new ForbiddenException('Only the recipient can reply');

        const replyRecipientId = parent.senderId;
        if (!replyRecipientId) throw new ForbiddenException('Cannot reply to a system message');

        return this.prisma.inboxMessage.create({
            data: {
                recipientId: replyRecipientId,
                senderId: senderUserId,
                type: 'reply',
                subject: `Re: ${parent.subject}`,
                body,
                relatedCourseId: parent.relatedCourseId ?? undefined,
                parentMessageId,
            },
            select: MESSAGE_SELECT,
        });
    }

    /** Internal — called by other services to send system messages */
    async sendSystemMessage(
        recipientId: number,
        subject: string,
        body: string,
        relatedCourseId?: number,
    ) {
        return this.prisma.inboxMessage.create({
            data: {
                recipientId,
                senderId: null,
                type: 'system',
                subject,
                body,
                relatedCourseId: relatedCourseId ?? undefined,
            },
        });
    }
}
