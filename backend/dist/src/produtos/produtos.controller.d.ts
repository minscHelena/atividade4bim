import { CreateProdutoDto } from './dto/create-produto.dto';
import { ProdutosService } from './produtos.service';
export declare class ProdutosController {
    private readonly produtosService;
    constructor(produtosService: ProdutosService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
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
    })[]>;
    findOne(id: number): Promise<{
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
    }>;
    create(createProdutoDto: CreateProdutoDto): Promise<{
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
    }>;
    remove(id: number): Promise<{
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
    }>;
}
