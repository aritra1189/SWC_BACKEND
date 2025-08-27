import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Course } from './entities/course.entity';
import { Unit } from '../unit/entities/unit.entity';
import { UserPurchase } from '../user-purchase/entities/user-purchase.entity';
import { CreateCourseDto, UpdateCourseDto } from './dto/create-course.dto';
import { DefaultStatus, AccessTypes, PurchaseType } from '../enum';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Unit)
    private unitRepository: Repository<Unit>,
    @InjectRepository(UserPurchase)
    private userPurchaseRepository: Repository<UserPurchase>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    const { unitIds, ...courseData } = createCourseDto;
    
    const course = this.courseRepository.create(courseData);
    
    if (unitIds && unitIds.length > 0) {
      const units = await this.unitRepository.find({
        where: { id: In(unitIds) }
      });
      if (units.length !== unitIds.length) {
        throw new NotFoundException('One or more units not found');
      }
      course.units = units;
    }
    
    return await this.courseRepository.save(course);
  }

  async findAll(status?: DefaultStatus): Promise<Course[]> {
    const where = status ? { status } : {};
    return await this.courseRepository.find({
      where,
      relations: [
        'units', 
        'courseContents', 
        'courseContents.videoLecture',
        'courseContents.audioLecture',
        'courseContents.studyMaterial',
        'courseContents.mcqTest'
      ],
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: [
        'units', 
        'courseContents', 
        'courseContents.videoLecture',
        'courseContents.audioLecture',
        'courseContents.studyMaterial',
        'courseContents.mcqTest'
      ],
    });
    
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const { unitIds, ...courseData } = updateCourseDto;
    
    const course = await this.findOne(id);
    
    Object.assign(course, courseData);
    
    if (unitIds !== undefined) {
      if (unitIds.length > 0) {
        const units = await this.unitRepository.find({
          where: { id: In(unitIds) }
        });
        if (units.length !== unitIds.length) {
          throw new NotFoundException('One or more units not found');
        }
        course.units = units;
      } else {
        course.units = [];
      }
    }
    
    return await this.courseRepository.save(course);
  }

  async remove(id: string): Promise<void> {
    const course = await this.findOne(id);
    course.status = DefaultStatus.DELETED;
    await this.courseRepository.save(course);
  }

  async checkUserAccess(userId: string, courseId: string): Promise<{
    hasFullAccess: boolean;
    purchasedItems: string[];
    course: Course;
  }> {
    const course = await this.findOne(courseId);
    
    if (course.accessType === AccessTypes.FREE) {
      return {
        hasFullAccess: true,
        purchasedItems: [],
        course
      };
    }
    
    const fullCoursePurchase = await this.userPurchaseRepository.findOne({
      where: {
        accountId: userId,
        courseId,
        purchaseType: PurchaseType.COURSE,
        status: DefaultStatus.ACTIVE
      }
    });
    
    if (fullCoursePurchase) {
      return {
        hasFullAccess: true,
        purchasedItems: ['FULL_COURSE'],
        course
      };
    }
    
    const individualPurchases = await this.userPurchaseRepository.find({
      where: {
        accountId: userId,
        courseId,
        status: DefaultStatus.ACTIVE
      }
    });
    
    const purchasedItems = individualPurchases.map(p => p.purchaseType);
    
    return {
      hasFullAccess: false,
      purchasedItems,
      course
    };
  }

  async getFreeCourses(): Promise<Course[]> {
    return await this.courseRepository.find({
      where: { 
        accessType: AccessTypes.FREE,
        status: DefaultStatus.ACTIVE 
      },
      relations: ['units', 'courseContents']
    });
  }

  async getPaidCourses(): Promise<Course[]> {
    return await this.courseRepository.find({
      where: { 
        accessType: AccessTypes.PAID,
        status: DefaultStatus.ACTIVE 
      },
      relations: ['units', 'courseContents']
    });
  }

  async searchCourses(query: string): Promise<Course[]> {
    return await this.courseRepository
      .createQueryBuilder('course')
      .where('course.name ILIKE :query OR course.description ILIKE :query', {
        query: `%${query}%`
      })
      .andWhere('course.status = :status', { status: DefaultStatus.ACTIVE })
      .leftJoinAndSelect('course.units', 'units')
      .leftJoinAndSelect('course.courseContents', 'courseContents')
      .getMany();
  }
}