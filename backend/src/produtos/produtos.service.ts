import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProdutoDto } from './dto/create-produto.dto';

const categoriaSelect = {
  select: {
    id: true,
    nome: true,
  },
} as const;

@Injectable()
export class ProdutosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.produto.findMany({
      orderBy: { nome: 'asc' },
      include: { categoria: categoriaSelect },
    });
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: { categoria: categoriaSelect },
    });

    if (!produto) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }

    return produto;
  }

  async create(dto: CreateProdutoDto) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: dto.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoria ${dto.categoriaId} não encontrada`,
      );
    }

    return this.prisma.produto.create({
      data: {
        nome: dto.nome,
        preco: dto.preco,
        quantidade: dto.quantidade,
        categoriaId: dto.categoriaId,
      },
      include: { categoria: categoriaSelect },
    });
  }

  async remove(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: {
        _count: {
          select: { movimentacoes: true },
        },
      },
    });

    if (!produto) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }

    if (produto._count.movimentacoes > 0) {
      throw new ConflictException(
        'Não é possível remover um produto que já possui movimentações registradas',
      );
    }

    try {
      return await this.prisma.produto.delete({
        where: { id },
        include: { categoria: categoriaSelect },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'Não é possível remover um produto que já possui movimentações registradas',
        );
      }
      throw error;
    }
  }
}
