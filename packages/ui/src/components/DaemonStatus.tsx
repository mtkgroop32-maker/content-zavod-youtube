import { useQuery } from '@tanstack/react-query';
import { fetchHealth } from '../api/health.js';

export function DaemonStatus() {
  const { isError, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 10_000,
    retry: false,
    staleTime: 8_000,
  });

  const online = !isError && !isLoading;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 12,
        color: online ? '#16a34a' : '#dc2626',
        marginLeft: 'auto',
        flexShrink: 0,
      }}
      title={online ? 'Bridge daemon connected' : 'Bridge daemon unreachable'}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: online ? '#16a34a' : '#dc2626',
          flexShrink: 0,
          boxShadow: online ? '0 0 0 2px #dcfce7' : '0 0 0 2px #fee2e2',
          transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
        }}
      />
      {online ? 'Bridge online' : 'Bridge offline — reconnecting…'}
    </div>
  );
}
