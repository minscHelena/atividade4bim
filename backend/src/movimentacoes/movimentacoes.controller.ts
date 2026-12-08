import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { MovimentacoesService } from './movimentacoes.service';

@ApiTags('movimentacoes')
@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly movimentacoesService: MovimentacoesService) {}

  @Get()
  @ApiOperation({
    summary:
      'Listar histórico de movimentações da mais recente para a mais antiga',
  })
  @ApiResponse({
    status: 200,
    description: 'Histórico de movimentações com produto e categoria',
  })
  findAll() {
    return this.movimentacoesService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Registrar uma movimentação de entrada ou saída' })
  @ApiResponse({
    status: 201,
    description: 'Movimentação registrada com estoque atualizado',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou estoque insuficiente',
  })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  create(@Body() createMovimentacaoDto: CreateMovimentacaoDto) {
    return this.movimentacoesService.create(createMovimentacaoDto);
  }
}
