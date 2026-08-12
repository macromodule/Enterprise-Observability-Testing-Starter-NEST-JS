# Contributing to Enterprise Observability Starter

Thank you for your interest in contributing! We welcome contributions of all kinds: bug fixes, new metric providers, exporter configurations, performance improvements, and documentation enhancements.

---

## 🛠️ Development Setup

1. **Fork and clone the repository:**
   ```bash
   git clone https://github.com/your-username/enterprise-observability.git
   cd enterprise-observability
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```

4. **Start the local observability stack:**
   ```bash
   npm run docker:up
   ```

5. **Run migrations and seed mock data:**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

6. **Start development server:**
   ```bash
   npm run start:dev
   ```

---

## 🧪 Quality Standards & Testing

Before submitting a Pull Request, ensure all checks pass:

```bash
# 1. Lint and format
npm run lint
npm run format

# 2. Verify TypeScript build
npm run build

# 3. Run unit tests
npm test

# 4. Run E2E tests (requires Docker running for Testcontainers)
npm run test:e2e
```

---

## 📄 License
By contributing, you agree that your contributions will be licensed under the project's [MIT License](LICENSE).
