"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const professor = await prisma.usuario.upsert({
        where: { email: 'professor@ifpr.edu.br' },
        update: {},
        create: {
            nome: 'Professor Nelson',
            email: 'professor@ifpr.edu.br',
            senha: await bcrypt.hash('123456', 10),
        },
    });
    const bebidas = await prisma.categoria.upsert({
        where: { nome: 'Bebidas' },
        update: {},
        create: { nome: 'Bebidas' },
    });
    const limpeza = await prisma.categoria.upsert({
        where: { nome: 'Limpeza' },
        update: {},
        create: { nome: 'Limpeza' },
    });
    await prisma.produto.createMany({
        data: [
            { nome: 'Refrigerante 2L', preco: 8.5, quantidade: 20, categoriaId: bebidas.id },
            { nome: 'Detergente', preco: 3.2, quantidade: 5, categoriaId: limpeza.id },
        ],
        skipDuplicates: true,
    });
    console.log(`Seed pronto! Usuário: ${professor.email} / senha 123456`);
}
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map