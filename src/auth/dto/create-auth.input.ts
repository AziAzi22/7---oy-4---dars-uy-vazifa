import { InputType, Field, GraphQLISODateTime } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, Length } from 'class-validator';

@InputType()
export class CreateAuthInput {

  @Field()
  @Transform(({ value }) => value.trim())
  @Length(3, 50)
  username: string;

  @Field()
  @Transform(({ value }) => value.trim())
  @IsEmail()
  email: string;

  @Field()
  @Transform(({ value }) => value.trim())
  @Length(8, 50)
  password: string;

  @Field({ defaultValue: 'user' })
  role: string;

  @Field({ nullable: true })
  otp: string;

  @Field(() => GraphQLISODateTime, { nullable: true })
  otpTime: Date;
}