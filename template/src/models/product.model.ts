import { Schema, model } from 'mongoose';

// Produto referencia Category (referencing): a categoria é compartilhada por
// muitos produtos e pode ser alterada de forma independente, sem precisar
// atualizar cada produto. Já as tags são pequenas, pertencem ao produto e são
// lidas junto com ele, por isso ficam embutidas (embedding) como array simples.
const productSchema = new Schema(
  {
    nome: {
      type: String,
      required: [true, 'nome é obrigatório.'],
      trim: true,
      minlength: [2, 'nome deve ter ao menos 2 caracteres.'],
      maxlength: [100, 'nome deve ter no máximo 100 caracteres.'],
    },
    descricao: { type: String, trim: true, maxlength: [500, 'descricao deve ter no máximo 500 caracteres.'] },
    preco: {
      type: Number,
      required: [true, 'preco é obrigatório.'],
      min: [0, 'preco não pode ser negativo.'],
    },
    estoque: {
      type: Number,
      required: [true, 'estoque é obrigatório.'],
      default: 0,
      min: [0, 'estoque não pode ser negativo.'],
      validate: {
        validator: Number.isInteger,
        message: 'estoque deve ser um número inteiro.',
      },
    },
    ativo: { type: Boolean, default: true },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'categoriaId é obrigatório.'],
    },
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      default: [],
    },
  },
  { timestamps: true, versionKey: false },
);

// Índice composto para consultas recorrentes por categoria e situação
// (ex.: produtos ativos de uma categoria e o $match do relatório agregado).
productSchema.index({ categoriaId: 1, ativo: 1 });
// Índice para filtros de situação + faixa de preço (regra ESR: igualdade antes de intervalo).
productSchema.index({ ativo: 1, preco: 1 });
// Apoia a ordenação estável da paginação.
productSchema.index({ createdAt: 1, _id: 1 });

export const Product = model('Product', productSchema);
