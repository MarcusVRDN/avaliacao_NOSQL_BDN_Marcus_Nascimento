import { Schema, model } from 'mongoose';

// TODO 1 – ALUNO: completar validações, normalização e índice(s) adequados.
// A referência para Category demonstra o relacionamento referencing.
const productSchema = new Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    descricao: { type: String, trim: true, maxlength: 500 },
    preco: { type: Number, required: true }, // TODO: impedir valores negativos.
    estoque: { type: Number, required: true, default: 0 }, // TODO: impedir valores negativos.
    ativo: { type: Boolean, default: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true },
);

// TODO 1 – ALUNO: criar índice composto útil para consultas por categoria e situação.
export const Product = model('Product', productSchema);
