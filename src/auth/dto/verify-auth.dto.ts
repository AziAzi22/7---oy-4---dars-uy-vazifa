import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class VerifyInput {
  @Field()
  email: string;

  @Field()
  otp: string;
}
