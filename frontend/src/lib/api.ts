import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  withCredentials: true,
});

// Resiliência do RF-14 em Exponential Backoff
api.interceptors.response.use(undefined, (err) => {
  const { config, response } = err;
  
  // If no config or no retry set, reject
  if (!config || !config.retryCount || config.retryCount >= 3) {
    return Promise.reject(err);
  }

  // Only retry on typical network errors or 5xx
  const shouldRetry = !response || (response.status >= 500 && response.status <= 599);
  
  if (shouldRetry) {
    config.retryCount = config.retryCount || 0;
    config.retryCount += 1;

    // Exponential backoff: 2^retryCount * 1s
    const backoffDelay = Math.pow(2, config.retryCount) * 1000;
    
    return new Promise((resolve) =>
      setTimeout(() => resolve(api(config)), backoffDelay)
    );
  }

  return Promise.reject(err);
});

export default api;
