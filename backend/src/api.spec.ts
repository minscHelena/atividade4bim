import {
  BadRequestException,
  ConflictException,
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test, TestingModule } from '@nestjs/testing';
import { TipoMovimentacao } from '@prisma/client';
import { AppModule } from './app.module';
import { ParseIdPipe } from './common/pipes/parse-id.pipe';
import { CreateMovimentacaoDto } from './movimentacoes/dto/create-movimentacao.dto';
import { MovimentacoesController } from './movimentacoes/movimentacoes.controller';
import { PrismaService } from './prisma/prisma.service';
import { CreateProdutoDto } from './produtos/dto/create-produto.dto';
import { ProdutosController } from './produtos/produtos.controller';

interface MockCategoria {
  id: number;
  nome: string;
}

interface MockProduto {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  categoriaId: number;
}

interface MockMovimentacao {
  id: number;
  produtoId: number;
  tipo: TipoMovimentacao;
  quantidade: number;
  criadoEm: Date;
}

function createInMemoryPrismaMock() {
  let categorias: MockCategoria[] = [
    { id: 1, nome: 'Bebidas' },
    { id: 2, nome: 'Limpeza' },
  ];
  let produtos: MockProduto[] = [
    {
      id: 1,
      nome: 'Refrigerante 2L',
      preco: 8.5,
      quantidade: 20,
      categoriaId: 1,
    },
    {
      id: 2,
      nome: 'Detergente',
      preco: 3.2,
      quantidade: 5,
      categoriaId: 2,
    },
  ];
  let movimentacoes: MockMovimentacao[] = [];
  let nextProdutoId = 3;
  let nextMovimentacaoId = 1;
  let failOnNextMovimentacaoCreate = false;

  const findCategoria = (id: number) =>
    categorias.find((c) => c.id === id) ?? null;

  const hydrateProduto = (
    p: MockProduto,
    include?: {
      categoria?: unknown;
      _count?: { select?: { movimentacoes?: boolean } };
    },
  ) => {
    const result: Record<string, unknown> = { ...p };
    if (include?.categoria) {
      result.categoria = findCategoria(p.categoriaId);
    }
    if (include?._count?.select?.movimentacoes) {
      result._count = {
        movimentacoes: movimentacoes.filter((m) => m.produtoId === p.id).length,
      };
    }
    return result;
  };

  const hydrateMovimentacao = (m: MockMovimentacao) => {
    const produto = produtos.find((p) => p.id === m.produtoId)!;
    return {
      ...m,
      produto: {
        ...produto,
        categoria: findCategoria(produto.categoriaId),
      },
    };
  };

  const client = {
    categoria: {
      findUnique: jest.fn(({ where }: { where: { id: number } }) =>
        Promise.resolve(findCategoria(where.id)),
      ),
    },
    produto: {
      findMany: jest.fn(
        ({
          orderBy,
          include,
        }: {
          orderBy?: { nome?: 'asc' | 'desc' };
          include?: { categoria?: unknown };
        }) => {
          const list = [...produtos];
          if (orderBy?.nome === 'asc') {
            list.sort((a, b) => a.nome.localeCompare(b.nome));
          }
          return Promise.resolve(list.map((p) => hydrateProduto(p, include)));
        },
      ),
      findUnique: jest.fn(
        ({
          where,
          include,
        }: {
          where: { id: number };
          include?: {
            categoria?: unknown;
            _count?: { select?: { movimentacoes?: boolean } };
          };
        }) => {
          const found = produtos.find((p) => p.id === where.id);
          return Promise.resolve(found ? hydrateProduto(found, include) : null);
        },
      ),
      create: jest.fn(
        ({
          data,
          include,
        }: {
          data: Omit<MockProduto, 'id'>;
          include?: { categoria?: unknown };
        }) => {
          const created: MockProduto = { id: nextProdutoId++, ...data };
          produtos.push(created);
          return Promise.resolve(hydrateProduto(created, include));
        },
      ),
      update: jest.fn(
        ({
          where,
          data,
        }: {
          where: { id: number };
          data: {
            quantidade: number | { increment?: number; decrement?: number };
          };
        }) => {
          const produto = produtos.find((p) => p.id === where.id)!;
          if (typeof data.quantidade === 'number') {
            produto.quantidade = data.quantidade;
          } else if (data.quantidade.increment !== undefined) {
            produto.quantidade += data.quantidade.increment;
          } else if (data.quantidade.decrement !== undefined) {
            produto.quantidade -= data.quantidade.decrement;
          }
          return Promise.resolve({ ...produto });
        },
      ),
      delete: jest.fn(
        ({
          where,
          include,
        }: {
          where: { id: number };
          include?: { categoria?: unknown };
        }) => {
          const index = produtos.findIndex((p) => p.id === where.id);
          const [removed] = produtos.splice(index, 1);
          return Promise.resolve(hydrateProduto(removed, include));
        },
      ),
    },
    movimentacao: {
      findMany: jest.fn(() => {
        const sorted = [...movimentacoes].sort((a, b) => {
          const timeDiff = b.criadoEm.getTime() - a.criadoEm.getTime();
          return timeDiff !== 0 ? timeDiff : b.id - a.id;
        });
        return Promise.resolve(sorted.map(hydrateMovimentacao));
      }),
      create: jest.fn(
        ({
          data,
        }: {
          data: {
            produtoId: number;
            tipo: TipoMovimentacao;
            quantidade: number;
          };
        }) => {
          if (failOnNextMovimentacaoCreate) {
            failOnNextMovimentacaoCreate = false;
            return Promise.reject(new Error('Falha simulada ao gravar'));
          }
          const created: MockMovimentacao = {
            id: nextMovimentacaoId++,
            ...data,
            criadoEm: new Date(Date.now() + nextMovimentacaoId * 10),
          };
          movimentacoes.push(created);
          return Promise.resolve(hydrateMovimentacao(created));
        },
      ),
    },
  };

  const $transaction = jest.fn(
    async <T>(cb: (tx: typeof client) => Promise<T>) => {
      const snapshotCategorias = categorias.map((c) => ({ ...c }));
      const snapshotProdutos = produtos.map((p) => ({ ...p }));
      const snapshotMovs = movimentacoes.map((m) => ({ ...m }));
      const snapshotNextProdId = nextProdutoId;
      const snapshotNextMovId = nextMovimentacaoId;
      try {
        return await cb(client);
      } catch (err) {
        categorias = snapshotCategorias;
        produtos = snapshotProdutos;
        movimentacoes = snapshotMovs;
        nextProdutoId = snapshotNextProdId;
        nextMovimentacaoId = snapshotNextMovId;
        throw err;
      }
    },
  );

  return {
    ...client,
    $transaction,
    setFailOnNextMovimentacaoCreate: (value: boolean) => {
      failOnNextMovimentacaoCreate = value;
    },
  };
}

describe('API Produtos e Movimentacoes (Acceptance)', () => {
  let app: INestApplication;
  let produtosController: ProdutosController;
  let movimentacoesController: MovimentacoesController;
  let prismaMock: ReturnType<typeof createInMemoryPrismaMock>;
  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
  const parseIdPipe = new ParseIdPipe();

  beforeAll(async () => {
    prismaMock = createInMemoryPrismaMock();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    produtosController = app.get(ProdutosController);
    movimentacoesController = app.get(MovimentacoesController);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /produtos retorna Detergente e Refrigerante 2L ordenados por nome com categoria', async () => {
    const body = (await produtosController.findAll()) as unknown as Array<{
      nome: string;
      categoria: { id: number; nome: string };
    }>;
    expect(body.map((p) => p.nome)).toEqual(['Detergente', 'Refrigerante 2L']);
    expect(body[0].categoria).toEqual({ id: 2, nome: 'Limpeza' });
    expect(body[1].categoria).toEqual({ id: 1, nome: 'Bebidas' });
  });

  it('GET /produtos/:id retorna produto, 404 se inexistente e 400 se id não numérico', async () => {
    const ok = (await produtosController.findOne(
      parseIdPipe.transform('2'),
    )) as unknown as { nome: string };
    expect(ok.nome).toBe('Detergente');

    await expect(
      produtosController.findOne(parseIdPipe.transform('999')),
    ).rejects.toThrow(NotFoundException);

    expect(() => parseIdPipe.transform('abc')).toThrow(BadRequestException);
    expect(() => parseIdPipe.transform('12abc')).toThrow(BadRequestException);
    expect(() => parseIdPipe.transform('1.5')).toThrow(BadRequestException);
  });

  it('POST /produtos valida campos, categoriaId inexistente e cadastra Suco de Uva', async () => {
    await expect(
      produtosController.create({
        nome: 'Teste',
        preco: 5,
        quantidade: 1,
        categoriaId: 999,
      }),
    ).rejects.toThrow(NotFoundException);

    await expect(
      validationPipe.transform(
        { nome: 'Sem Preco', quantidade: 1, categoriaId: 1 },
        { type: 'body', metatype: CreateProdutoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        { nome: 'A', preco: 5, quantidade: 1, categoriaId: 1 },
        { type: 'body', metatype: CreateProdutoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        { nome: '   ', preco: 5, quantidade: 1, categoriaId: 1 },
        { type: 'body', metatype: CreateProdutoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        { nome: 'Qtd Negativa', preco: 5, quantidade: -1, categoriaId: 1 },
        { type: 'body', metatype: CreateProdutoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        {
          nome: 'Extra',
          preco: 5,
          quantidade: 1,
          categoriaId: 1,
          desconto: 1,
        },
        { type: 'body', metatype: CreateProdutoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    const dto = (await validationPipe.transform(
      { nome: 'Suco de Uva', preco: 6.0, quantidade: 10, categoriaId: 1 },
      { type: 'body', metatype: CreateProdutoDto },
    )) as CreateProdutoDto;

    const createdBody = (await produtosController.create(dto)) as unknown as {
      id: number;
      nome: string;
      categoria: { id: number; nome: string };
    };
    expect(createdBody.nome).toBe('Suco de Uva');
    expect(createdBody.categoria).toEqual({ id: 1, nome: 'Bebidas' });

    const list = (await produtosController.findAll()) as unknown as Array<{
      nome: string;
    }>;
    expect(list.map((p) => p.nome)).toEqual([
      'Detergente',
      'Refrigerante 2L',
      'Suco de Uva',
    ]);
  });

  it('POST /movimentacoes e GET /movimentacoes seguem estoque, ordenação e rollback', async () => {
    const mov1Body = (await movimentacoesController.create({
      produtoId: 2,
      tipo: TipoMovimentacao.ENTRADA,
      quantidade: 10,
    })) as unknown as {
      produto: { quantidade: number; categoria: { nome: string } };
    };
    expect(mov1Body.produto.quantidade).toBe(15);
    expect(mov1Body.produto.categoria.nome).toBe('Limpeza');

    const mov2Body = (await movimentacoesController.create({
      produtoId: 1,
      tipo: TipoMovimentacao.SAIDA,
      quantidade: 3,
    })) as unknown as {
      produto: { quantidade: number; categoria: { nome: string } };
    };
    expect(mov2Body.produto.quantidade).toBe(17);
    expect(mov2Body.produto.categoria.nome).toBe('Bebidas');

    const hist1Body =
      (await movimentacoesController.findAll()) as unknown as Array<{
        produto: { nome: string };
      }>;
    expect(hist1Body.map((m) => m.produto.nome)).toEqual([
      'Refrigerante 2L',
      'Detergente',
    ]);

    await expect(
      movimentacoesController.create({
        produtoId: 2,
        tipo: TipoMovimentacao.SAIDA,
        quantidade: 50,
      }),
    ).rejects.toThrow(
      new BadRequestException(
        'Estoque insuficiente. Disponível: 15, solicitado: 50',
      ),
    );

    await expect(
      validationPipe.transform(
        { produtoId: 2, tipo: 'TROCA', quantidade: 1 },
        { type: 'body', metatype: CreateMovimentacaoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        { produtoId: 2, tipo: 'ENTRADA', quantidade: 0 },
        { type: 'body', metatype: CreateMovimentacaoDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      movimentacoesController.create({
        produtoId: 999,
        tipo: TipoMovimentacao.ENTRADA,
        quantidade: 1,
      }),
    ).rejects.toThrow(NotFoundException);

    prismaMock.setFailOnNextMovimentacaoCreate(true);
    await expect(
      movimentacoesController.create({
        produtoId: 2,
        tipo: TipoMovimentacao.ENTRADA,
        quantidade: 5,
      }),
    ).rejects.toThrow('Falha simulada ao gravar');

    const detergenteAfterFail = (await produtosController.findOne(
      2,
    )) as unknown as { quantidade: number };
    expect(detergenteAfterFail.quantidade).toBe(15);
  });

  it('DELETE /produtos/:id retorna 409 se houver movimentações e remove Suco de Uva', async () => {
    expect(() => parseIdPipe.transform('abc')).toThrow(BadRequestException);

    await expect(produtosController.remove(2)).rejects.toThrow(
      ConflictException,
    );

    await produtosController.remove(3);

    await expect(produtosController.remove(3)).rejects.toThrow(
      NotFoundException,
    );

    const list = (await produtosController.findAll()) as unknown as Array<{
      nome: string;
    }>;
    expect(list.map((p) => p.nome)).toEqual(['Detergente', 'Refrigerante 2L']);
  });

  it('Swagger expõe todas as rotas agrupadas em produtos e movimentacoes', () => {
    const config = new DocumentBuilder()
      .setTitle('API de Controle de Estoque')
      .setVersion('1.0')
      .build();
    const doc = SwaggerModule.createDocument(app, config);

    expect(doc.paths['/produtos'].get?.tags).toEqual(['produtos']);
    expect(doc.paths['/produtos'].post?.tags).toEqual(['produtos']);
    expect(doc.paths['/produtos/{id}'].get?.tags).toEqual(['produtos']);
    expect(doc.paths['/produtos/{id}'].delete?.tags).toEqual(['produtos']);
    expect(doc.paths['/movimentacoes'].get?.tags).toEqual(['movimentacoes']);
    expect(doc.paths['/movimentacoes'].post?.tags).toEqual(['movimentacoes']);
    expect(doc.paths['/']).toBeUndefined();
  });
});
