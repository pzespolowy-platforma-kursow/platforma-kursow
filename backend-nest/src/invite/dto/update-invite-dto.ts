/**
 * Request DTO for updating invites.
 */
export class UpdateInviteDTO {
    constructor(
        public friendlyName: string,
        public validFrom: Date,
        public validTo: Date,
        public maxUses: number,
) {}

}
