// Mock for generated PrismaClient to avoid import.meta.url issues in Jest CommonJS tests
export class PrismaClient {
  constructor() {}
  $connect() {
    return Promise.resolve();
  }
  $disconnect() {
    return Promise.resolve();
  }
}
