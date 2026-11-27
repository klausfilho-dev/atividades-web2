import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { CreateTarefaDto } from './dto/create-tarefa.dto';
import { UpdateTarefaDto } from './dto/update-tarefa.dto';
import { TarefasService } from './tarefas.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// Tipos de arquivo aceitos no anexo: imagens e PDF.
const TIPOS_PERMITIDOS = /^(image\/(png|jpe?g|webp|gif)|application\/pdf)$/;
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB

// @UseGuards protege TODAS as rotas: exige um token JWT válido no cookie.
@UseGuards(JwtAuthGuard)
@Controller('tarefas')
export class TarefasController {
  constructor(private readonly tarefasService: TarefasService) {}

  @Get()
  findAll() {
    return this.tarefasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tarefasService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTarefaDto, @Req() req: Request) {
    // O e-mail do destinatário vem do token JWT (JwtStrategy.validate).
    const email = (req.user as { email?: string } | undefined)?.email;
    return this.tarefasService.create(dto, email);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTarefaDto) {
    return this.tarefasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tarefasService.remove(id);
  }

  // Upload multipart/form-data, campo "arquivo".
  // Sem "storage" no interceptor, o Multer deixa o arquivo em memória (file.buffer).
  @Post(':id/anexo')
  @UseInterceptors(FileInterceptor('arquivo'))
  anexar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: TAMANHO_MAXIMO }),
          new FileTypeValidator({ fileType: TIPOS_PERMITIDOS }),
        ],
      }),
    )
    arquivo: Express.Multer.File,
  ) {
    return this.tarefasService.anexar(id, arquivo);
  }
}
