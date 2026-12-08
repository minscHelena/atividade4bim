import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TipoMovimentacao } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';

const movimentacaoInclude = {
  produto: {
    include: {
      categoria: {
        select: {
          id: true,
          nome: true,
        },
      },
    },
  },
} as const;

@Injectable()
export class MovimentacoesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.movimentacao.findMany({
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
      include: movimentacaoInclude,
    });
  }

  create(dto: CreateMovimentacaoDto) {
    return this.prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({
        where: { id: dto.produtoId },
      });

      if (!produto) {
        throw new NotFoundException(`Produto ${dto.produtoId} não encontrado`);
      }

      if (
        dto.tipo === TipoMovimentacao.SAIDA &&
        produto.quantidade < dto.quantidade
      ) {
        throw new BadRequestException(
          `Estoque insuficiente. Disponível: ${produto.quantidade}, solicitado: ${dto.quantidade}`,
        );
      }

      await tx.produto.update({
        where: { id: produto.id },
        data: {
          quantidade:
            dto.tipo === TipoMovimentacao.ENTRADA
              ? { increment: dto.quantidade }
              : { decrement: dto.quantidade },
        },
      });

      return tx.movimentacao.create({
        data: {
          produtoId: produto.id,
          tipo: dto.tipo,
          quantidade: dto.quantidade,
        },
        include: movimentacaoInclude,
      });
    });
  }
}
