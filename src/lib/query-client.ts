import { QueryClient, DefaultOptions } from '@tanstack/react-query'

function exponentialBackoffWithJitter(attemptIndex: number) {
  const base = 1000
  const expo = Math.min(base * 2 ** attemptIndex, 30000)
  const jitter = Math.random() * 1000
  return Math.round(expo + jitter)
}

export type CreateQueryClientOptions = {
  defaultOptions?: Partial<DefaultOptions>
}

export function createQueryClient({ defaultOptions }: CreateQueryClientOptions = {}) {
  const baseDefaults: DefaultOptions = {
    queries: {
      staleTime: 1000 * 60 * 3,
      refetchOnWindowFocus: false,
      retry: 3,
      retryDelay: (attemptIndex: number) => exponentialBackoffWithJitter(attemptIndex),
    },
  }

  const merged = defaultOptions ? (Object.assign({}, baseDefaults, defaultOptions) as unknown as DefaultOptions) : baseDefaults

  return new QueryClient({ defaultOptions: merged })
}

export function getQueryClient() {
  if (typeof window === 'undefined') {
    return createQueryClient()
  }

  const g = globalThis as unknown as { __REACT_QUERY_CLIENT__?: QueryClient }
  if (!g.__REACT_QUERY_CLIENT__) {
    g.__REACT_QUERY_CLIENT__ = createQueryClient()
  }
  return g.__REACT_QUERY_CLIENT__!
}