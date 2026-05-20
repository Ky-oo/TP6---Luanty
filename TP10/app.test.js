const request = require('supertest');
const app = require('./app');

describe('GET /', () => {
  it('doit répondre avec un code HTTP 200', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
  });
});
