/**
 * Test Setup File
 * 
 * This file is run before each test file. It sets up:
 * - DOM testing utilities
 * - Mock implementations for browser APIs
 * - Common test utilities
 */

import '@testing-library/jest-dom';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock fetch for API tests
global.fetch = vi.fn();

// Mock performance.now() for timing tests
vi.spyOn(performance, 'now').mockImplementation(() => Date.now());

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
  localStorageMock.getItem.mockReturnValue(null);
});

// Clean up after each test
afterEach(() => {
  vi.restoreAllMocks();
});

