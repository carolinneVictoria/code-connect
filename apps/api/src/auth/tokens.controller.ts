import { Body, Controller, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { Public, TokenService } from '@nestjs/authentication';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CredentialsService } from './credentials.service.js';
import { SignInDto } from './dto/sign-in.dto.js';
import { TokenResponseDto } from './dto/token-response.dto.js';

@ApiTags('auth')
@Public()
@Controller('auth/tokens')
export class TokensController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly tokens: TokenService,
  ) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: 'Login: emite um access token JWT' })
  @ApiOkResponse({ type: TokenResponseDto })
  @ApiBadRequestResponse({ description: 'Payload inválido.' })
  @ApiUnauthorizedResponse({ description: 'Email ou senha inválidos.' })
  async issue(@Body() dto: SignInDto): Promise<TokenResponseDto> {
    const user = await this.credentials.verify(dto.email, dto.password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return this.tokens.issue(user.id, { method: 'password' });
  }
}
