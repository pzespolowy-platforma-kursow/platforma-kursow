import { ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { GetInviteManagerDTO } from "./dto/get-invite-manager-dto";
import { PrismaClient } from "@prisma/client";
import { UpdateInviteDTO } from "./dto/update-invite-dto";
import { CreateInviteDTO } from "./dto/create-invite-dto";
import { randomUUID } from "crypto";
import { info } from "console";

@Injectable()
export class InvitesService{
    constructor(private prisma : PrismaService){

    }
    /**
     * Method checks if the specified code can be used
     * @param inviteCode Invite code used
     */
    async isValid(inviteCode : string){
        const invite = await this.prisma.invites_hidden.findUnique({
            where: {
                code: inviteCode
            },
            select: {
                validFrom: true,
                validTo: true,
                maxUses: true,
                _count: {
                    select: {
                        relatedUserscourses: true
                    }
                }
            }
        });

        if(invite == null) return false;

        const currentDate = new Date()

        const isDateValid = invite.validFrom <= currentDate && currentDate <= invite.validTo
        const freeSlotsPresent = invite._count.relatedUserscourses < invite.maxUses;

        return isDateValid && freeSlotsPresent;
    }

    /**
     * Gets id of the course from invite code
     * @param inviteCode invite code
     * @returns id of the course
     */

    async getCourseIdFromInvite(inviteCode : string) {
        const invite = await this.prisma.invites_hidden.findUnique({
            where: {
                code: inviteCode
            },
            select: {
                courseId: true
            }
        });

        if(invite == null) throw new NotFoundException("No such invite");

        return invite.courseId;
    }
    /**
     * Selects and returns as InvitesManagerDTO
     * @param where Where statement
     * @returns list of elements as InvitesManagerDTO
     */
    private async getInvitesManagerDTO(where) {
        const invites = await this.prisma.invites_hidden.findMany({
            where: where,
            select: {
                uniqueId: true,
                friendlyName: true,
                code: true,
                courseId: true,
                validFrom: true,
                validTo: true,
                maxUses: true,
                _count: {
                    select: {
                        relatedUserscourses: true
                    }
                },
                createdById: true,
                createdAt: true
            }

            });


        const invitesDTO = invites.map((invite) => {return new GetInviteManagerDTO(
            invite.uniqueId,
            invite.friendlyName,
            invite.code,
            invite.courseId,
            invite.validFrom,
            invite.validTo,
            invite.maxUses,
            invite._count.relatedUserscourses,
            invite.createdById,
            invite.createdAt
        )});

        return invitesDTO;

    }

    /**
     * Lists invites linked to specified course.
     * @param courseId Id of the course
     * @param userId Id of the user requesting to view invites.
     * @returns List of courses as manager DTO
     */

    async getInvitesByCourseId(courseId : number, userId : number) {
        if(! await this.isUserAuthorizedToModifyInvites(userId, courseId)) throw new ForbiddenException("User is not allowed to view invites for this course");
        return this.getInvitesManagerDTO({
            courseId: courseId
        });

    }


    /**
     * Lists invites made by specified creator.
     * @param creatorId Id of the creator
     * @returns List of courses as manager DTO
     */
    async getInvitesByCreatorId(creatorId : number) {
        return this.getInvitesManagerDTO({
            createdById: creatorId,
        })
    }

    /**
     * Method checks if user can modify invites to course.
     * @param userId Id of the user making the change
     * @param courseId Course linked with invite
     * @returns True if user can make changes. False otherwise.
     */

    private async isUserAuthorizedToModifyInvites(userId : number, courseId : number) {
        const course = await this.prisma.courses.findUnique({
            where: {
                id: courseId
            },
            select: {
                author: true,
            }
        });

        return course?.author === userId;
    }

    /**
     * Method checks if specified invite code is already in the database
     * @param code Code to check
     * @returns True if code is unique, false otherwise
     */

    private async isCodeUnique(code : string){
        const invites = await this.prisma.invites_hidden.findUnique({
            where: {
                code: code
            }
        });

        return invites == null;
    }

    /**
     * Method generates unique uuid4 code
     * @returns uuid4 code as string
     */
    private async generateUniqueCode() {
        
        let code = "";

        do {
            code = randomUUID().toString();
        }
        while(!await this.isCodeUnique(code));

        return code;
    }

    /**
     * Method creates invite code
     * @param userId Author id.
     * @param inviteCreateDTO DTO with creation data. If invite code is not specified an uuid4 is used.
     * @returns id of the invite created
     */
    async createInvite(userId : number, inviteCreateDTO : CreateInviteDTO) {
        const courseId = await inviteCreateDTO.courseId;
        if(!await this.isUserAuthorizedToModifyInvites(userId, courseId)){
            throw new ForbiddenException("User is not authorized to create invites for this course");
        }
        
        const code = inviteCreateDTO.code ?? await this.generateUniqueCode();

        // Make sure the code is unique

        if(!await this.isCodeUnique(code)){
            throw new ConflictException("Invite code already exists");
        }

        
        const ret = await this.prisma.invites_hidden.create({
            data: {
                friendlyName: inviteCreateDTO.friendlyName,
                code: code,
                courseId: inviteCreateDTO.courseId,
                validFrom: inviteCreateDTO.validFrom,
                validTo: inviteCreateDTO.validTo,
                maxUses: inviteCreateDTO.maxUses,
                createdById: userId,
                createdAt: new Date()
            }
        });

        return ret.uniqueId;
    }

    /**
     * Updates invite code
     * @param userId ID of the user modifying the invite
     * @param inviteId ID of the invite code
     * @param inviteUpdateDTO DTO with new data
     */

    async updateInvite(userId : number, inviteId : number, inviteUpdateDTO : UpdateInviteDTO){
        const invite = await this.prisma.invites_hidden.findUnique({
            where: {
                uniqueId: inviteId
            },
        });
        if(invite == null) {
            throw new NotFoundException("Invite not found");
        }
        else if(!await this.isUserAuthorizedToModifyInvites(userId, invite.courseId)){
            throw new ForbiddenException("User is not authorized to modify invites for this course");
        }

        await this.prisma.invites_hidden.update({
            where: {
                uniqueId: inviteId
            },
            data: {
                friendlyName: inviteUpdateDTO.friendlyName,
                validFrom: inviteUpdateDTO.validFrom,
                validTo: inviteUpdateDTO.validTo,
                maxUses: inviteUpdateDTO.maxUses
            }
        });
    }
    /**
     * Method deletes an invite
     * @param userId Id of the user deleting the invite
     * @param inviteId ID of the invite
     */
    async deleteInvite(userId : number, inviteId : number){
        const invite = await this.prisma.invites_hidden.findUnique({
            where: {
                uniqueId: inviteId
            },
        });
        if(invite == null) {
            throw new NotFoundException("Invite not found");
        }
        else if(!await this.isUserAuthorizedToModifyInvites(userId, invite.courseId)){
            throw new ForbiddenException("User is not authorized to modify invites for this course");
        }

        await this.prisma.invites_hidden.delete({
            where: {
                uniqueId: inviteId
            }
        });
        
    }

    /**
     * Method makes sure user can accept invite. If user can't, the method throws an exception.
     * @param userId User id
     * @param inviteCode Invite code
     * @param courseId The course user is trying to join. Makes sure it matches the id of the course for which the invite is valid.
     */
    async ensureCanAcceptInvite(userId : number, inviteCode : string, courseId: number) {
        const invite = await this.prisma.invites_hidden.findUnique({
            where: {
                code: inviteCode
            }
        });
        if(invite == null) throw new NotFoundException("Invite not found");

        const _courseId = invite.courseId;
        if(_courseId != courseId) throw new ForbiddenException("The invite is not valid for this course.");

        // check if user already accepted the invite
        const userCourse = async ()=> { await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: userId,
                    courseid: _courseId
                },
                inviteUsedId: invite.uniqueId
            }
        });};

        if((await userCourse()) != null) throw new ForbiddenException("User already accepted this invite");

        // check if invite is valid
        if(!await this.isValid(inviteCode)) throw new ForbiddenException("Invite is not valid");
    }

}
