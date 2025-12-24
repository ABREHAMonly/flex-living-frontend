// vite-env.d.ts - Updated
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_APP_URL: string
  readonly VITE_APP_VERSION: string
  readonly VITE_NODE_ENV: 'development' | 'production' | 'test'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Runtime environment validation
export const validateEnv = () => {
  const required = ['VITE_API_BASE_URL'];
  
  for (const key of required) {
    if (!import.meta.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
  
  if (import.meta.env.VITE_NODE_ENV === 'production') {
    console.log = () => {}; // Disable console.log in production
  }
};