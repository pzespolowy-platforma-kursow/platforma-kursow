import { ApiProperty } from "@nestjs/swagger";

/**
 * Response DTO for managing invites.
 */

export class GetInviteManagerDTO {
  @ApiProperty()
  id: number;

  @ApiProperty()
  friendlyName: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  courseId: number;

  @ApiProperty()
  validFrom: Date;

  @ApiProperty()
  validTo: Date;

  @ApiProperty()
  maxUses: number;

  @ApiProperty()
  usesCount: number;

  @ApiProperty()
  authorId: number;

  @ApiProperty()
  createdAt: Date;

  constructor(
    id: number,
    friendlyName: string,
    code: string,
    courseId: number,
    validFrom: Date,
    validTo: Date,
    maxUses: number,
    usesCount: number,
    authorId: number,
    createdAt: Date
  ) {
    this.id = id;
    this.friendlyName = friendlyName;
    this.code = code;
    this.courseId = courseId;
    this.validFrom = validFrom;
    this.validTo = validTo;
    this.maxUses = maxUses;
    this.usesCount = usesCount;
    this.authorId = authorId;
    this.createdAt = createdAt;
  }
}