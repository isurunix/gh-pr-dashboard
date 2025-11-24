# E2E Tests

End-to-end tests using Playwright. Tests require both backend and frontend running.

## Running Tests

```bash
# Ensure backend is running on :8080
cd backend && mvn spring-boot:run

# In another terminal, run E2E tests
cd frontend
npm run test:e2e           # Run all tests
npm run test:e2e:ui        # Interactive UI mode
npm run test:e2e:headed    # See browser
```

## Test Coverage

- **Board Management** (6 tests): CRUD operations, navigation
- **Settings & PAT** (6 tests): GitHub token management
- **PR Management** (6 tests): Add, remove, validate PRs
- **Dashboard** (8 tests): Metrics, status counts
- **Export/Import** (6 tests): Data portability

Total: 31 E2E tests

## Notes

Tests are written for expected UI but may need selector adjustments based on actual implementation.
Screenshots and videos are captured on failure for debugging.
