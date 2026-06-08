import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateMaterialDto } from './dto/create-material.dto';
import { CreateMaterialPageDto } from './dto/create-material-page.dto';
import { InvitesService } from 'src/invite/invite.service';
import { InboxService } from '../inbox/inbox.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CoursesService {
    constructor(
        private prisma: PrismaService,
        private inviteService: InvitesService,
        private inboxService: InboxService,
        private uploadService: UploadService,
    ) { }

    private computeRating(ratings: { rating: number }[]) {
        if (ratings.length === 0) return { avgRating: null, ratingCount: 0 };
        const avg = ratings.reduce((s, r) => s + r.rating, 0) / ratings.length;
        return { avgRating: Math.round(avg * 10) / 10, ratingCount: ratings.length };
    }

    // GET /courses
    async findPublic() {
        const courses = await this.prisma.courses.findMany({
            where: {
                access: {
                    in: ['public', 'partial'],
                },
            },
            select: {
                id: true,
                name: true,
                tokens: true,
                description: true,
                shortDescription: true,
                tags: true,
                access: true,
                created_at: true,
                author: true,
                ratings: { select: { rating: true } },
            },
        });
        return courses.map(({ ratings, ...rest }) => ({
            ...rest,
            ...this.computeRating(ratings),
        }));
    }

    getMyCourses(userId: number) {
        return this.prisma.courses.findMany({
            where: {
                userscourses: {
                    some: { userid: userId },
                },
            },
        });
    }

    getApplicationsForAuthor(userId: number) {
        return this.prisma.invites_partial.findMany({
            where: {
                course: {
                    author: userId,
                },
            },
            select: {
                uniqueId: true,
                applicantName: true,
                courseName: true,
                appliedAt: true,
                status: true,
            },
            orderBy: {
                appliedAt: 'desc',
            },
        });
    }

    private async getApplicationForAuthor(applicationId: number, userId: number) {
        const application = await this.prisma.invites_partial.findUnique({
            where: { uniqueId: applicationId },
            include: {
                course: {
                    select: {
                        id: true,
                        author: true,
                    },
                },
            },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        if (application.course.author !== userId) {
            throw new ForbiddenException('Only author can manage applications for this course');
        }

        return application;
    }

    private async setApplicationStatus(
        applicationId: number,
        userId: number,
        status: 'accepted' | 'not_accepted',
    ) {
        const application = await this.getApplicationForAuthor(applicationId, userId);

        await this.prisma.invites_partial.update({
            where: { uniqueId: applicationId },
            data: { status },
        });

        return application;
    }

    async acceptApplication(applicationId: number, userId: number) {
        const application = await this.setApplicationStatus(applicationId, userId, 'accepted');

        await this.prisma.userscourses.upsert({
            where: {
                userid_courseid: {
                    userid: application.applicantId,
                    courseid: application.courseId,
                },
            },
            update: {},
            create: {
                userid: application.applicantId,
                courseid: application.courseId,
            },
        });

        await this.inboxService.sendSystemMessage(
            application.applicantId,
            `Zgłoszenie do kursu "${application.courseName}" zaakceptowane`,
            `Twoje zgłoszenie do kursu "${application.courseName}" zostało zaakceptowane. Możesz teraz rozpocząć naukę.`,
            application.courseId,
        );

        return { success: true, status: 'accepted' };
    }

    async rejectApplication(applicationId: number, userId: number) {
        const application = await this.setApplicationStatus(applicationId, userId, 'not_accepted');

        const existingEnrollment = await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: application.applicantId,
                    courseid: application.courseId,
                },
            },
        });

        if (existingEnrollment) {
            await this.prisma.userscourses.delete({
                where: { uniqueid: existingEnrollment.uniqueid },
            });
        }

        await this.inboxService.sendSystemMessage(
            application.applicantId,
            `Zgłoszenie do kursu "${application.courseName}" odrzucone`,
            `Niestety Twoje zgłoszenie do kursu "${application.courseName}" zostało odrzucone.`,
            application.courseId,
        );

        return { success: true, status: 'not_accepted' };
    }


    // GET /courses/:id
    async findOne(id: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                tokens: true,
                description: true,
                shortDescription: true,
                tags: true,
                access: true,
                created_at: true,
                author: true,
                ratings: { select: { rating: true } },
            },
        });
        if (!course) return null;
        const { ratings, ...rest } = course;
        return { ...rest, ...this.computeRating(ratings) };
    }

    // GET /courses/:id/description
    async getDescription(courseId: number, userId?: number, inviteCode? : string) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        const author = await this.prisma.users.findUnique({where: {id:course?.author}});
        const materials = await this.prisma.coursematerials.findMany({
            where: { courseid: course?.id},
            orderBy: { created_at: 'asc' },
        });
        if (!course) throw new NotFoundException('Course not found');
        const ratings = await this.prisma.courseRating.findMany({ where: { courseId: courseId }, select: { rating: true } });
        const ratingInfo = this.computeRating(ratings);
        const reviewCount = await this.prisma.courseReview.count({ where: { courseId: courseId } });
        const myRatingRow = userId ? await this.prisma.courseRating.findUnique({
            where: { userId_courseId: { userId, courseId } },
            select: { rating: true },
        }) : null;
        const basePayload = {
            name: course.name,
            description: course.description,
            author: author?.name,
            access: course.access,
            tokens: course.tokens,
            materials: materials.map(m => ({ id: m.uniqueid, title: m.name })),
            ...ratingInfo,
            reviewCount,
            myRating: myRatingRow?.rating ?? null,
        };
        // public: everyone can see
        if (course.access === 'public') return basePayload;

        // hidden: author, enrolled user, or user with valid invite code
        if (course.access === 'hidden') {
            const isAuthor = course.author === userId;
            if (!isAuthor) {
                const enrolled = userId ? await this.prisma.userscourses.findUnique({
                    where: { userid_courseid: { userid: userId, courseid: courseId } }
                }) : null;
                if (!enrolled) {
                    if (!inviteCode) throw new ForbiddenException();
                    const inviteCourseId = await this.inviteService.getCourseIdFromInvite(inviteCode).catch(() => null);
                    if (inviteCourseId !== courseId) throw new ForbiddenException();
                    const valid = await this.inviteService.isValid(inviteCode);
                    if (!valid) throw new ForbiddenException();
                }
            }
            return basePayload;
        }

        // partial: description is public, but materials stay restricted
        return basePayload;
    }

    // POST /courses
    async create(data: CreateCourseDto, authorId: number) {
        const createdCourse= await this.prisma.courses.create({
            data: {
                name: data.name,
                description: data.description ?? undefined,
                shortDescription: data.shortDescription ?? undefined,
                tags: data.tags ?? [],
                access: data.access,
                users: {
                    connect: { id: authorId },
                }
            },
        });
        console.log(createdCourse)
        
        await this.prisma.userscourses.create({
            data: {
                userid: authorId,
                courseid: createdCourse.id
            },
        });
        return createdCourse
    }

    async applyToPartialCourse(courseId: number, userId: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
            select: {
                id: true,
                name: true,
                access: true,
                author: true,
            },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.access !== 'partial') {
            throw new ForbiddenException('Applications are available only for partial courses');
        }

        if (course.author === userId) {
            throw new ForbiddenException('Author cannot apply to their own course');
        }

        const user = await this.prisma.users.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const existingEnrollment = await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: userId,
                    courseid: courseId,
                },
            },
        });

        if (existingEnrollment) {
            throw new ConflictException('User is already enrolled in this course');
        }

        const existingApplication = await this.prisma.invites_partial.findUnique({
            where: {
                applicantId_courseId: {
                    applicantId: userId,
                    courseId,
                },
            },
        });

        if (existingApplication) {
            return { success: true, alreadyApplied: true, status: existingApplication.status };
        }

        const application = await this.prisma.invites_partial.create({
            data: {
                applicantId: user.id,
                applicantName: user.name,
                applicantEmail: user.email,
                courseId: course.id,
                courseName: course.name,
                courseAccess: course.access,
            },
        });

        return { success: true, alreadyApplied: false, status: application.status };
    }

    /**
     * Method enrolls user in a course
     * @param userId Id of the user to enroll
     * @param courseId Id of the course
     * @param inviteCode Invite code. Optional
     * @returns 
     */
    async enroll(userId: number, courseId: number, inviteCode?: string) {

        const course = await this.prisma.courses.findUnique(
            {
                where: {id: courseId},
                select: {access: true}
            }
        );

        if(course == null) throw new NotFoundException("Course not found");
        const notAllowedToJoin = new ForbiddenException("User is not allowed to join this course.");
        const noCode = new ForbiddenException("User is missing a code needed to join this course.");
        switch(course.access){
            case 'public': break;                             // Anyone can join
            case 'partial': 
                if(inviteCode) this.inviteService.ensureCanAcceptInvite(userId, inviteCode ?? "", courseId);
                else throw noCode;
                break;
            case 'hidden':
                if (!inviteCode) throw noCode;
                {
                    const inviteCourseId = await this.inviteService.getCourseIdFromInvite(inviteCode).catch(() => { throw noCode; });
                    if (inviteCourseId !== courseId) throw noCode;
                    const valid = await this.inviteService.isValid(inviteCode);
                    if (!valid) throw new ForbiddenException('Invite code is invalid or expired');
                }
                break;
            default:
                break;
        }

        return this.prisma.userscourses.create({
            data: {
                userid: userId,
                courseid: courseId,
                // checkpoints НЕ створюємо тут
            },
        });
    }

    async unenroll(userId: number, courseId: number) {
        const userCourse = await this.prisma.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
        });
        if (!userCourse) throw new NotFoundException('Not enrolled');

        await this.prisma.userscourses.delete({ where: { uniqueid: userCourse.uniqueid } });
        return { success: true };
    }

    async getCourseContent(courseId: number, userId?: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        // 🔓 public → всі
        if (course.access === 'public') {
            return this.getMaterialss(courseId);
        }

        // 🔒 hidden → автор або записаний користувач
        if (course.access === 'hidden') {
            if (course.author !== userId) {
                if (!userId) throw new UnauthorizedException();
                const enrolled = await this.prisma.userscourses.findUnique({
                    where: { userid_courseid: { userid: userId, courseid: courseId } }
                });
                if (!enrolled) throw new ForbiddenException();
            }
            return this.getMaterialss(courseId);
        }

        // 🟡 partial → тільки записані
        if (course.access === 'partial') {
            if (!userId) {
                throw new UnauthorizedException();
            }

            const enrolled = await this.prisma.userscourses.findUnique({
                where: {
                    userid_courseid: {
                        userid: userId,
                        courseid: courseId,
                    },
                },
            });

            if (!enrolled) {
                throw new ForbiddenException();
            }

            return this.getMaterialss(courseId);
        }
    }

    private getMaterialss(courseId: number) {
        return this.prisma.coursematerials.findMany({
            where: { courseid: courseId },
            orderBy: { created_at: 'asc' },
        });
    }

    async addCourseContent(
        courseId: number,
        userId: number,
        dto: CreateMaterialDto,
    ) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course || course.author !== userId) {
            throw new ForbiddenException();
        }

        return this.prisma.coursematerials.create({
            data: {
                courseid: courseId,
                name: dto.name,
                type: dto.type,
                content: dto.content,
                tokens: dto.tokens ?? 0,
            },
        });
    }

    // courses.service.ts
    async getMaterials(courseId: number, userId?: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        // 🟢 PUBLIC → всі матеріали
        if (course.access === 'public') {
            return this.prisma.coursematerials.findMany({
                where: { courseid: courseId },
                orderBy: { uniqueid: 'asc' },
            });
        }

        // 🔒 PARTIAL → pokazujemy materiały tylko zapisanym użytkownikom
        const userCourse = userId
            ? await this.prisma.userscourses.findUnique({
                  where: {
                      userid_courseid: {
                          userid: userId,
                          courseid: courseId,
                      },
                  },
              })
            : null;

        if (!userCourse) {
            throw new ForbiddenException('Not enrolled');
        }

        // Zamiast checkpointów — zwracamy wszystkie materiały kursu (można rozszerzyć logikę dostępu)
        return this.prisma.coursematerials.findMany({ where: { courseid: courseId }, orderBy: { uniqueid: 'asc' } });
    }

    // oznacz materiał jako ukończony (przeniesiona logika z MaterialsService)
    async completeMaterialInCourse(courseId: number, materialUniqueId: number, userId: number) {
        const material = await this.prisma.coursematerials.findUnique({ where: { uniqueid: materialUniqueId } });
        if (!material || material.courseid !== courseId) throw new NotFoundException();

        const userCourse = await this.prisma.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
        });
        if (!userCourse) throw new ForbiddenException();

        const total = await this.prisma.coursematerials.count({ where: { courseid: courseId } });

        const whereUnique = { userscoursesid_materialid: { userscoursesid: userCourse.uniqueid, materialid: materialUniqueId } };
        const existing = await this.prisma.usersmaterialprogress.findUnique({ where: whereUnique as any });

        if (existing && existing.completed) return { success: true, alreadyCompleted: true };

        if (existing) {
            await this.prisma.usersmaterialprogress.update({ where: { uniqueid: existing.uniqueid }, data: { completed: true, completed_at: new Date(), last_page: existing.last_page } });
        } else {
            // mark as completed (set last_page to total pages)
            const totalPages = await this.prisma.materialpages.count({ where: { materialid: materialUniqueId } });
            await this.prisma.usersmaterialprogress.create({ data: { userscoursesid: userCourse.uniqueid, materialid: materialUniqueId, last_page: totalPages, completed: true, completed_at: new Date() } });
        }

        // przeliczamy procent kursu i zapisujemy w tabeli courses
        const completedCount = await this.prisma.usersmaterialprogress.count({ where: { userscoursesid: userCourse.uniqueid, completed: true } });
        const newPercentage = total === 0 ? 0 : Math.min(100, Math.round((completedCount / total) * 100));

        await this.prisma.courses.update({ where: { id: courseId }, data: { percentage: newPercentage } });

        return { success: true, newlyCompleted: true, percentage: newPercentage };
    }

    // zwraca procent ukończenia kursu dla użytkownika
    // removed getMaterialsPercentage — percentage stored on course and updated on material completion

    // Pobierz konkretną stronę materiału
    async getMaterialPage(courseId: number, materialId: number, page: number, userId?: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        // access check (reuse logic z getCourseContent)
        if (course.access === 'hidden' && course.author !== userId) {
            const enrolled = userId ? await this.prisma.userscourses.findUnique({
                where: { userid_courseid: { userid: userId, courseid: courseId } }
            }) : null;
            if (!enrolled) throw new ForbiddenException();
        }
        if (course.access === 'partial' && userId) {
            const enrolled = await this.prisma.userscourses.findUnique({
                where: { userid_courseid: { userid: userId, courseid: courseId } },
            });
            if (!enrolled) throw new ForbiddenException();
        }

        const material = await this.prisma.coursematerials.findUnique({ where: { uniqueid: materialId } });
        if (!material || material.courseid !== courseId) throw new NotFoundException('Material not found');

        const pageRec = await this.prisma.materialpages.findFirst({
            where: { materialid: materialId, page_number: page },
            ...(userId ? {
                include: {
                    bookmarks: {
                        where: { userId },
                        select: { note: true },
                    },
                },
            } : {}),
        });
        if (!pageRec) throw new NotFoundException('Page not found');

        return pageRec;
    }

    async getNextMaterialPage(courseId: number, materialId: number, page: number, userId?: number) {
        return this.getMaterialPage(courseId, materialId, page + 1, userId);
    }

    async getPreviousMaterialPage(courseId: number, materialId: number, page: number, userId?: number) {
        if (page <= 1) throw new NotFoundException('No previous page');
        return this.getMaterialPage(courseId, materialId, page - 1, userId);
    }

    // Zapisuje, że użytkownik obejrzał daną stronę materiału (aktualizuje/utworzy usersmaterialprogress)
    async viewMaterialPage(courseId: number, materialId: number, page: number, userId: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        const material = await this.prisma.coursematerials.findUnique({ where: { uniqueid: materialId } });
        if (!material || material.courseid !== courseId) throw new NotFoundException('Material not found');

        const userCourse = await this.prisma.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
        });
        if (!userCourse) throw new ForbiddenException('Not enrolled');

        const totalPages = await this.prisma.materialpages.count({ where: { materialid: materialId } });

        const whereUnique = { userscoursesid_materialid: { userscoursesid: userCourse.uniqueid, materialid: materialId } };

        const existing = await this.prisma.usersmaterialprogress.findUnique({ where: whereUnique as any });

        if (existing) {
            if (page > existing.last_page) {
                const data: any = { last_page: page };
                let markedCompleted = false;
                if (page >= totalPages && totalPages > 0) {
                    data.completed = true;
                    data.completed_at = new Date();
                    markedCompleted = true;
                }
                const updated = await this.prisma.usersmaterialprogress.update({ where: { uniqueid: existing.uniqueid }, data });
                if (markedCompleted) {
                    const total = await this.prisma.coursematerials.count({ where: { courseid: courseId } });
                    const completedCount = await this.prisma.usersmaterialprogress.count({ where: { userscoursesid: userCourse.uniqueid, completed: true } });
                    const newPercentage = total === 0 ? 0 : Math.min(100, Math.round((completedCount / total) * 100));
                    await this.prisma.courses.update({ where: { id: courseId }, data: { percentage: newPercentage } });
                    return { ...updated, coursePercentage: newPercentage } as any;
                }
                return updated;
            }
            return existing;
        }

        const createData: any = {
            userscoursesid: userCourse.uniqueid,
            materialid: materialId,
            last_page: page,
        };
        if (page >= totalPages && totalPages > 0) {
            createData.completed = true;
            createData.completed_at = new Date();
        }
        let created = await this.prisma.usersmaterialprogress.create({ data: createData });
        if (createData.completed) {
            const total = await this.prisma.coursematerials.count({ where: { courseid: courseId } });
            const completedCount = await this.prisma.usersmaterialprogress.count({ where: { userscoursesid: userCourse.uniqueid, completed: true } });
            const newPercentage = total === 0 ? 0 : Math.min(100, Math.round((completedCount / total) * 100));
            await this.prisma.courses.update({ where: { id: courseId }, data: { percentage: newPercentage } });
            created = { ...created, coursePercentage: newPercentage } as any;
        }
        return created;
    }

    // Tworzy nową stronę materiału (domyślnie append: page_number = max + 1)
    async createMaterialPage(courseId: number, materialId: number, dto: CreateMaterialPageDto, userId: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');
        if (course.author !== userId) throw new ForbiddenException('Only author can add pages');

        const material = await this.prisma.coursematerials.findUnique({ where: { uniqueid: materialId } });
        if (!material || material.courseid !== courseId) throw new NotFoundException('Material not found');

        // append: determine next page_number
        const last = await this.prisma.materialpages.findFirst({ where: { materialid: materialId }, orderBy: { page_number: 'desc' } });
        const pageNumber = (last?.page_number ?? 0) + 1;

        // Create page — extract title from content if present so the title column is populated
        const pageTitle: string | null = (dto.content as any)?.title ?? null;
        const createdPage = await this.prisma.materialpages.create({ data: { materialid: materialId, page_number: pageNumber, title: pageTitle, content: dto.content } });

        // increment pages_count on material (safe if column exists with default 0)
        try {
            await this.prisma.coursematerials.update({ where: { uniqueid: materialId }, data: { pages_count: { increment: 1 } as any } as any });
        } catch (e) {
            // if DB doesn't support increment in this context, fallback to manual count update
            await this.prisma.coursematerials.update({ where: { uniqueid: materialId }, data: { pages_count: (await this.prisma.materialpages.count({ where: { materialid: materialId } })) } as any });
        }

        return createdPage;
    }

    // zwraca kursy, których autorem jest podany użytkownik
    async getAuthoredCourses(userId: number) {
        const courses = await this.prisma.courses.findMany({
            where: { author: userId },
            select: {
                id: true,
                name: true,
                description: true,
                shortDescription: true,
                tags: true,
                access: true,
                created_at: true,
                author: true,
                _count: { select: { userscourses: true } },
            },
            orderBy: { created_at: 'desc' },
        });
        return courses.map(c => ({
            ...c,
            membersCount: c._count.userscourses,
            _count: undefined,
        }));
    }

    // Update course description (only author)
    async updateDescription(courseId: number, userId: number, description: string, shortDescription?: string) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');
        if (course.author !== userId) throw new ForbiddenException('Only author can update description');

        const data: any = { description };
        if (typeof shortDescription !== 'undefined') data.shortDescription = shortDescription;

        return this.prisma.courses.update({ where: { id: courseId }, data });
    }

    // POST /courses/:id/rate
    async rateCourse(courseId: number, userId: number, rating: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        await this.prisma.courseRating.upsert({
            where: { userId_courseId: { userId, courseId } },
            update: { rating },
            create: { userId, courseId, rating },
        });

        const ratings = await this.prisma.courseRating.findMany({ where: { courseId }, select: { rating: true } });
        return this.computeRating(ratings);
    }

    // GET /courses/:id/reviews
    async getReviews(courseId: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        return this.prisma.courseReview.findMany({
            where: { courseId },
            select: {
                uniqueid: true,
                content: true,
                createdAt: true,
                user: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // POST /courses/:id/review
    async addReview(courseId: number, userId: number, content: string) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        const review = await this.prisma.courseReview.upsert({
            where: { userId_courseId: { userId, courseId } },
            update: { content },
            create: { userId, courseId, content },
            select: {
                uniqueid: true,
                content: true,
                createdAt: true,
                user: { select: { name: true } },
            },
        });

        return review;
    }

    async submitAttachment(
        courseId: number,
        materialId: number,
        pageNumber: number,
        userId: number,
        file: Express.Multer.File,
    ) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        const enrolled = await this.prisma.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
        });
        if (!enrolled) throw new ForbiddenException('Not enrolled in this course');

        const pageRec = await this.prisma.materialpages.findFirst({
            where: { materialid: materialId, page_number: pageNumber },
        });
        if (!pageRec) throw new NotFoundException('Page not found');

        const fileUrl = await this.uploadService.uploadAny(file);

        const submission = await this.prisma.pageSubmission.create({
            data: {
                pageId: pageRec.uniqueid,
                userId,
                courseId,
                materialId,
                fileKey: fileUrl,
                fileName: file.originalname,
            },
        });

        const submitter = await this.prisma.users.findUnique({ where: { id: userId }, select: { name: true } });
        await this.inboxService.sendSystemMessage(
            course.author,
            `Nowy załącznik: ${course.name}`,
            `Użytkownik ${submitter?.name ?? 'nieznany'} przesłał plik "${file.originalname}" do strony ${pageNumber} materiału kursu "${course.name}".\n\nLink do pliku: ${fileUrl}`,
            courseId,
        );

        return { success: true, fileUrl, submissionId: submission.uniqueid };
    }

    async createBookmark(
        pageId: number,
        userId: number,
        note?: string,
    ) {
        return await this.prisma.bookmarks.upsert({
            where: { user_page_unique_bookmark: { userId, pageId } },
            update: { note: note ?? null },
            create: { pageId, userId, note },
        });
    }
    async removeBookmark(
        pageId: number,
        userId : number
    ){
         return await this.prisma.bookmarks.deleteMany({
            where : {
                userId:userId,
                pageId:pageId
            }
         })
    }
    async getBookmarksByMaterial(materialId: number, userId: number) {
        const pages = await this.prisma.materialpages.findMany({
            select: { uniqueid: true, page_number: true },
            where: { materialid: materialId },
        });
        const ids = pages.map(p => p.uniqueid);
        const pageNumberMap = new Map(pages.map(p => [p.uniqueid, p.page_number]));
        const bookmarks = await this.prisma.bookmarks.findMany({
            where: { pageId: { in: ids }, userId },
            select: { pageId: true, note: true },
        });
        return bookmarks.map(b => ({ ...b, pageNumber: pageNumberMap.get(b.pageId) ?? null }));
    }

    async saveCourse(userId: number, courseId: number, type: 'FAVORITE' | 'WATCH_LATER') {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');
        return this.prisma.savedCourse.upsert({
            where: { userId_courseId: { userId, courseId } },
            update: { type },
            create: { userId, courseId, type },
        });
    }

    async unsaveCourse(userId: number, courseId: number) {
        await this.prisma.savedCourse.deleteMany({ where: { userId, courseId } });
        return { success: true };
    }

    async getSavedCourses(userId: number) {
        const saved = await this.prisma.savedCourse.findMany({
            where: { userId },
            include: {
                course: {
                    select: {
                        id: true,
                        name: true,
                        shortDescription: true,
                        access: true,
                        percentage: true,
                    },
                },
            },
            orderBy: { savedAt: 'desc' },
        });
        return saved.map(s => ({ ...s.course, savedType: s.type, savedAt: s.savedAt }));
    }
}
