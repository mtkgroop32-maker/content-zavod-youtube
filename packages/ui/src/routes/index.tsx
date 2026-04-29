import { useQuery } from '@tanstack/react-query';
import { fetchHealth } from '../api/health.js';

export function IndexComponent() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return <p style={{ color: '#888' }}>Connecting to bridge daemon...</p>;
  }

  if (isError) {
    return (
      <div style={{ color: '#c0392b' }}>
        <p>
          <strong>Bridge daemon not running.</strong>
        </p>
        <p>
          Start it with: <code>pnpm --filter @gsd/bridge dev</code>
        </p>
        <p style={{ fontSize: 12, color: '#999' }}>{String(error)}</p>
      </div>
    );
  }

  return (
    <div>
      <p>
        Bridge status:{' '}
        <strong style={{ color: '#27ae60' }} data-testid="bridge-status">
          {data?.status}
        </strong>
      </p>
      <p style={{ color: '#888', fontSize: 14 }}>
        Version: {data?.version} — checked at {new Date(data?.timestamp ?? 0).toLocaleTimeString()}
      </p>
    </div>
  );
}
