import type { ProgressReport } from '@lexilearn/workers';

interface ModelDownloadProgressProps {
  readonly report: ProgressReport;
  readonly modelId: string;
}

export const ModelDownloadProgress = ({ report, modelId }: ModelDownloadProgressProps) => {
  const pct = Math.max(0, Math.min(100, Math.round(report.progress * 100)));
  return (
    <div
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-lg)',
        boxShadow: 'var(--elev-1)',
        maxWidth: 'var(--max-width-prose)',
      }}
    >
      <p
        style={{
          margin: 0,
          marginBottom: 'var(--space-sm)',
          fontSize: 'var(--text-body)',
          fontWeight: 700,
        }}
      >
        Downloading model — {modelId}
      </p>
      <p
        style={{
          margin: 0,
          marginBottom: 'var(--space-md)',
          fontSize: 'var(--text-body)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {report.text || 'Preparing…'} ({pct}%)
      </p>
      <progress
        value={pct}
        max={100}
        style={{
          width: '100%',
          height: 12,
          accentColor: 'var(--color-primary)',
        }}
      />
      <span
        aria-hidden="true"
        style={{
          display: 'block',
          marginTop: 'var(--space-xs)',
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {pct}%
      </span>
      <p
        style={{
          marginTop: 'var(--space-md)',
          marginBottom: 0,
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-muted)',
        }}
      >
        This happens once. After it finishes, the model loads instantly from your browser cache.
      </p>
    </div>
  );
};
