import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './User.entity';

export enum LocationType {
  PHYSICAL = 'physical',
  REMOTE = 'remote',
}

export enum JobStatus {
  NEW = 'NEW',
  ASSIGNED = 'ASSIGNED',
  TRANSCRIBED = 'TRANSCRIBED',
  REVIEWED = 'REVIEWED',
  COMPLETED = 'COMPLETED',
}

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  case_name!: string;

  @Column({ type: 'integer' })
  duration!: number;

  @Column({
    type: 'enum',
    enum: LocationType,
  })
  location_type!: LocationType;

  @Column({ type: 'varchar', nullable: true })
  location!: string | null;

  @Column({
    type: 'enum',
    enum: JobStatus,
    default: JobStatus.NEW,
  })
  status!: JobStatus;

  @ManyToOne(() => User, { nullable: true })
  reporter!: User | null;

  @ManyToOne(() => User, { nullable: true })
  editor!: User | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
