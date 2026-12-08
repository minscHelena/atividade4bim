import { PrismaService } from '../prisma/prisma.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
export declare class MovimentacoesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        produto: {
            categoria: {
                id: number;
                nome: string;
            };
        } & {
            id: number;
            nome: string;
            quantidade: number;
            preco: number;
            categoriaId: number;
        };
    } & {
        id: number;
        produtoId: number;
        tipo: import("@prisma/client").$Enums.TipoMovimentacao;
        quantidade: number;
        criadoEm: Date;
    })[]>;
    create(dto: CreateMovimentacaoDto): Promise<{
        produto: {
            categoria: {
                id: number;
                nome: string;
            };
        } & {
            id: number;
            nome: string;
            quantidade: number;
            preco: number;
            categoriaId: number;
        };
    } & {
        id: number;
        produtoId: number;
        tipo: import("@prisma/client").$Enums.TipoMovimentacao;
        quantidade: number;
        criadoEm: Date;
    }>;
}
