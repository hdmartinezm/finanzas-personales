interface EnvironmentConfig {
  apiUrl: string;
  environment: string;
  cognitoUserPoolId?: string;
  cognitoClientId?: string;
  awsRegion: string;
  enableAnalytics: boolean;
  enableDebugMode: boolean;
}

const environments: Record<string, EnvironmentConfig> = {
  development: {
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    environment: 'development',
    awsRegion: 'us-east-1',
    enableAnalytics: false,
    enableDebugMode: true,
  },
  production: {
    apiUrl: import.meta.env.VITE_API_URL || '/api',
    environment: 'production',
    cognitoUserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
    cognitoClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
    awsRegion: import.meta.env.VITE_AWS_REGION || 'us-east-1',
    enableAnalytics: true,
    enableDebugMode: false,
  },
};

const currentEnvironment = import.meta.env.VITE_ENVIRONMENT || 'development';

export const config: EnvironmentConfig = environments[currentEnvironment] || environments.development;

export default config;