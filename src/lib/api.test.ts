import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('API Client', () => {
  beforeEach(() => {
    // Clear module cache to reset axios instance
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('should create axios instance with correct baseURL from environment variable', async () => {
    // Set environment variable
    vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
    
    // Dynamically import to pick up env variable
    const { default: api } = await import('./api');
    
    expect(api.defaults.baseURL).toBe('https://api.example.com');
  });

  it('should enable withCredentials for cookie support', async () => {
    vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
    
    const { default: api } = await import('./api');
    
    expect(api.defaults.withCredentials).toBe(true);
  });

  it('should set timeout to 15000ms', async () => {
    vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
    
    const { default: api } = await import('./api');
    
    expect(api.defaults.timeout).toBe(15000);
  });

  it('should log error when NEXT_PUBLIC_API is not defined', async () => {
    // Store original console.error
    const originalError = console.error;
    const consoleErrorMock = vi.fn();
    console.error = consoleErrorMock;
    
    // Clear environment variable
    vi.stubEnv('NEXT_PUBLIC_API', undefined as any);
    
    // Import api client (will trigger console.error)
    await import('./api');
    
    expect(consoleErrorMock).toHaveBeenCalledWith(
      'NEXT_PUBLIC_API environment variable is not defined. Axios client will use relative URLs against the current origin.'
    );
    
    // Restore console.error
    console.error = originalError;
  });

  it('should create axios instance when NEXT_PUBLIC_API is undefined', async () => {
    vi.stubEnv('NEXT_PUBLIC_API', undefined as any);
    
    const { default: api } = await import('./api');
    
    expect(api.defaults.baseURL).toBeUndefined();
    expect(api.defaults.withCredentials).toBe(true);
    expect(api.defaults.timeout).toBe(15000);
  });

  it('should be an axios instance', async () => {
    vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
    
    const { default: api } = await import('./api');
    
    // Check if it has axios methods
    expect(typeof api.get).toBe('function');
    expect(typeof api.post).toBe('function');
    expect(typeof api.put).toBe('function');
    expect(typeof api.delete).toBe('function');
    expect(typeof api.patch).toBe('function');
  });

  it('should handle different baseURL formats correctly', async () => {
    const testCases = [
      'https://api.example.com',
      'http://localhost:8080',
      'https://api.example.com/',
      'http://192.168.1.1:3001',
    ];

    for (const baseURL of testCases) {
      vi.resetModules();
      vi.stubEnv('NEXT_PUBLIC_API', baseURL);
      
      const { default: api } = await import('./api');
      
      expect(api.defaults.baseURL).toBe(baseURL);
    }
  });

  describe('wakeApi', () => {
    it('sends 1 request to the API root per page load, with the login timeout', async () => {
      vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
      const client = await import('./api');
      const get = vi.spyOn(client.default, 'get').mockResolvedValue({ status: 200 });

      await client.wakeApi();
      await client.wakeApi();

      expect(get).toHaveBeenCalledTimes(1);
      expect(get).toHaveBeenCalledWith('/', { timeout: 90_000 });
      expect(client.AUTH_TIMEOUT_MS).toBe(90_000);
    });

    it('ignores a failed wake-up request', async () => {
      vi.stubEnv('NEXT_PUBLIC_API', 'https://api.example.com');
      const client = await import('./api');
      vi.spyOn(client.default, 'get').mockRejectedValue(new Error('timeout'));

      await expect(client.wakeApi()).resolves.toBeUndefined();
    });
  });
});
