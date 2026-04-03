import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CheckPolicies } from '../common/decorators';
import { PoliciesGuard } from '../casl/policies.guard';
import { Action } from '../common/enums';
import { User } from './entities/user.entity';
import { MongoAbility } from '@casl/ability';

@Controller('users')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Manage, User))
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, User))
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Read, User))
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Delete(':id')
  @CheckPolicies((ability: MongoAbility) => ability.can(Action.Manage, User))
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
