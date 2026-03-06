/**
 * Request DTO for creating invites.
 */
export class CreateInviteDTO {
    constructor(
        public friendlyName: string,
        public code: string | undefined,
        public courseId: number,
        public validFrom: Date,
        public validTo: Date,
        public maxUses: number,
) {}

}
