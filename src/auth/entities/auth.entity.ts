import { ObjectType, Field, Int, GraphQLISODateTime } from '@nestjs/graphql';
import { Column, PrimaryGeneratedColumn, Entity } from 'typeorm';

@ObjectType()
@Entity()
export class Auth {
  @PrimaryGeneratedColumn()
  @Field(() => Int)
  id: number;

  @Column({ unique: true })
  @Field()
  username: string;

  @Column({ unique: true })
  @Field()
  email: string;

  @Column()
  password: string;

  @Column({ default: 'user' })
  @Field()
  role: string;

  @Column({ default: false })
  @Field()
  isVerified: boolean;

  @Column({ type: 'varchar', default: null, nullable: true })
  @Field(() => String, { nullable: true })
  otp: string | null;

  @Column({ type: 'timestamp', nullable: true })
  @Field(() => GraphQLISODateTime, { nullable: true })
  otpTime: Date | null;
}
