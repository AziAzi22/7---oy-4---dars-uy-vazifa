import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { Auth } from './entities/auth.entity';
import { CreateAuthInput } from './dto/create-auth.input';
import { LoginAuthInput } from './dto/login-auth.dto';
import { ForgotPasswordInput } from './dto/forgot-password.dto';
import { VerifyInput } from './dto/verify-auth.dto';

import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class AuthMessage {
  @Field()
  message: string;
}

@ObjectType()
export class AuthToken {
  @Field()
  token: string;
}

@Resolver(() => Auth)
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Query(() => String)
  ping() {
    return 'pong';
  }

  @Mutation(() => AuthMessage)
  registerAuth(@Args('createAuthInput') createAuthInput: CreateAuthInput) {
    return this.authService.register(createAuthInput);
  }

  @Mutation(() => AuthToken)
  async verifyAuth(@Args('verifyInput') verifyInput: VerifyInput) {
    const { token } = await this.authService.verify(
      verifyInput.email,
      verifyInput.otp,
    );
    return { token };
  }

  @Mutation(() => AuthToken)
  async loginAuth(@Args('loginInput') loginInput: LoginAuthInput) {
    const { token } = await this.authService.login(
      loginInput.email,
      loginInput.password,
    );
    return { token };
  }

  @Mutation(() => AuthMessage)
  async resendOtpAuth(@Args('email') email: string) {
    const { message } = await this.authService.resendOtp(email);
    return { message };
  }

  @Mutation(() => AuthMessage)
  async forgotPasswordAuth(
    @Args('forgotPasswordInput') forgotPasswordInput: ForgotPasswordInput,
  ) {
    const { message } = await this.authService.forgotPassword(
      forgotPasswordInput.email,
      forgotPasswordInput.otp,
      forgotPasswordInput.newPassword,
    );
    return { message };
  }
}
