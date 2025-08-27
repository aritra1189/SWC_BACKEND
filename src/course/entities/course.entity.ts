import { Unit } from '../../unit/entities/unit.entity';
import { CourseContent } from '../../course-content/entities/course-content.entity';
import { UserPurchase } from '../../user-purchase/entities/user-purchase.entity';
import { AccessTypes, DefaultStatus } from '../../enum';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm';

@Entity()
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountPrice: number;

  @Column({ type: 'enum', enum: AccessTypes, default: AccessTypes.FREE })
  accessType: AccessTypes;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.ACTIVE })
  status: DefaultStatus;

  @Column({ type: 'int', default: 0 })
  totalDuration: number; // in minutes

  @Column({ type: 'int', default: 0 })
  totalLectures: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  level: string; // Beginner, Intermediate, Advanced

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ type: 'text', nullable: true })
  whatYouWillLearn: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToMany(() => Unit, { cascade: true })
  @JoinTable()
  units: Unit[];

  @OneToMany(() => CourseContent, (content) => content.course)
  courseContents: CourseContent[];

  @OneToMany(() => UserPurchase, (purchase) => purchase.course)
  purchases: UserPurchase[];
}