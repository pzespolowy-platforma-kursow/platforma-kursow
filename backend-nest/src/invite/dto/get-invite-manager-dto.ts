/**
 * Response DTO for managing invites.
 */
export class GetInviteManagerDTO {
    constructor(
        public id: number,
        public friendlyName: string,
        public code: string,
        public courseId: number,
        public validFrom: Date,
        public validTo: Date,
        public maxUses: number,
        public usesCount: number,
        public authorId: number,
        public createdAt: Date 
) {}

}
