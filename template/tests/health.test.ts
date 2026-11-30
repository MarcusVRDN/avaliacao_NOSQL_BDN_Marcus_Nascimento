import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';

describe('GET /', () => {
  it('retorna os metadados básicos da API', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('API Avaliação NoSQL DSM');
  });
});
