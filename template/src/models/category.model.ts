import { Schema, model } from 'mongoose';

// Categoria é uma coleção independente, referenciada pelos produtos.
const categorySchema = new Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 60, unique: true },
    descricao: { type: String, trim: true, maxlength: 200 },
    ativa: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Category = model('Category', categorySchema);
