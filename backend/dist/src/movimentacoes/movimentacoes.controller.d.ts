import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { MovimentacoesService } from './movimentacoes.service';
export declare class MovimentacoesController {
    private readonly movimentacoesService;
    constructor(movimentacoesService: MovimentacoesService);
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
    create(createMovimentacaoDto: CreateMovimentacaoDto): Promise<{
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
