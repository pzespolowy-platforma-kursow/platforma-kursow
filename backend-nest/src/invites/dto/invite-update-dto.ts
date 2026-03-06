/**
 * Request DTO for updating invites.
 */
export class InviteUpdateDTO {
    constructor(
        public friendlyName: string,
        public validFrom: Date,
        public validTo: Date,
        public maxUses: number,
) {}

}
