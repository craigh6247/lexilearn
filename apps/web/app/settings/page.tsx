'use client';

import { Banner, Card } from '@lexilearn/ui';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { isConvexLive } from '../providers/ConvexProvider.tsx';
import { usePack } from '../providers/PackProvider.tsx';
import { useSettings } from '../providers/SettingsProvider.tsx';
import { listPacks } from '@lexilearn/content';
import { useRouter, useSearchParams } from 'next/navigation';

const SettingsPage = () => {
  const { settings, update } = useSettings();
  const { pack } = usePack();
  const router = useRouter();
  const searchParams = useSearchParams();

  const switchPack = (id: string): void => {
    // Pack is read from `?pack=` query param. Navigate to settings with the new pack
    // so it sticks across links until full Convex profile lands.
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    params.set('pack', id);
    router.push(`/settings?${params.toString()}`);
  };

  return (
    <main
      style={{
        maxWidth: 'var(--max-width-app)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--space-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
      }}
    >
      <header>
        <h1
          style={{
            margin: 0,
            fontSize: 'var(--text-h1)',
            lineHeight: 'var(--line-heading)',
            letterSpacing: 'var(--tracking-heading)',
          }}
        >
          Settings
        </h1>
        <p
          style={{
            marginTop: 'var(--space-sm)',
            marginBottom: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
          }}
        >
          Active pack: <strong>{pack.displayName}</strong>
        </p>
      </header>

      {!isConvexLive() ? (
        <Banner variant="info">
          Settings save in your browser. They'll sync across devices once Convex is configured.
        </Banner>
      ) : null}

      <Section
        title="Appearance"
        description="Cream by default per the dyslexia design system; switch to Dark for low-light reading."
      >
        <RadioRow
          name="theme"
          label="Theme"
          value={settings.themePref}
          onChange={(v) => update({ themePref: v as typeof settings.themePref })}
          options={[
            { value: 'cream', label: 'Cream (default)' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
        <RadioRow
          name="size"
          label="Text size"
          value={settings.sizePref}
          onChange={(v) => update({ sizePref: v as typeof settings.sizePref })}
          options={[
            { value: 'default', label: 'Default (18px body)' },
            { value: 'large', label: 'Large (22px)' },
            { value: 'extra-large', label: 'Extra-large (26px)' },
          ]}
        />
        <RadioRow
          name="font"
          label="Font"
          value={settings.fontPref}
          onChange={(v) => update({ fontPref: v as typeof settings.fontPref })}
          options={[
            { value: 'OpenDyslexic', label: 'OpenDyslexic (default)' },
            { value: 'Atkinson Hyperlegible', label: 'Atkinson Hyperlegible' },
          ]}
        />
      </Section>

      <Section
        title="Active pack"
        description="Switch the learning context. Your items in each pack are kept separate."
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-sm)',
          }}
        >
          {listPacks().map((p) => {
            const active = p.id === pack.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => switchPack(p.id)}
                style={{
                  padding: 'var(--space-md)',
                  backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-bg-surface)',
                  border: `2px solid ${active ? 'var(--color-primary)' : 'var(--color-border-subtle)'}`,
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-default)',
                  fontSize: 'var(--text-body)',
                  fontWeight: 700,
                  color: 'var(--color-text-primary)',
                  textAlign: 'left',
                }}
              >
                {p.displayName}
                <div
                  style={{
                    fontSize: 'var(--text-caption)',
                    color: 'var(--color-text-secondary)',
                    fontWeight: 400,
                  }}
                >
                  {p.type}
                </div>
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        title="Cloud LLM"
        description="Off by default. Local WebGPU inference keeps everything on your device. Cloud mode sends prompts to the provider you choose."
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <input
            type="checkbox"
            checked={settings.cloudModeOptIn}
            onChange={(e) => update({ cloudModeOptIn: e.currentTarget.checked })}
            style={{ width: 24, height: 24, cursor: 'pointer' }}
          />
          <span style={{ fontSize: 'var(--text-body)' }}>
            Enable cloud LLM mode (your conversation will leave your device).
          </span>
        </label>
        {settings.cloudModeOptIn ? (
          <Banner variant="warning">
            Cloud mode is enabled. The Route Handler at <code>/api/cloud-llm/*</code> will proxy
            requests to the configured provider. Set <code>LEXILEARN_KEY_SECRET</code> in your
            deploy environment before exposing this in production.
          </Banner>
        ) : null}
      </Section>

      <Section
        title="Cached AI models"
        description="Model weights live in the browser Cache API after first load. Clear them to force a fresh download next session — useful if a model is corrupted or you want to switch quantisation."
      >
        <ClearModelsButton />
      </Section>

      <Section title="Documentation">
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-sm)',
          }}
        >
          <li>
            <Link href="/" style={{ color: 'var(--color-primary)' }}>
              Home
            </Link>
          </li>
          <li>
            <a
              href="https://github.com/anthropics/claude-code"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--color-primary)' }}
            >
              Source on GitHub →
            </a>
          </li>
        </ul>
      </Section>
    </main>
  );
};

interface SectionProps {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
}

const Section = ({ title, description, children }: SectionProps) => (
  <Card>
    <h2 style={{ margin: 0, marginBottom: 'var(--space-sm)', fontSize: 'var(--text-h2)' }}>
      {title}
    </h2>
    {description ? (
      <p
        style={{
          margin: 0,
          marginBottom: 'var(--space-lg)',
          fontSize: 'var(--text-body)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {description}
      </p>
    ) : null}
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      {children}
    </div>
  </Card>
);

interface RadioRowProps {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly options: readonly { value: string; label: string }[];
}

const RadioRow = ({ name, label, value, onChange, options }: RadioRowProps) => (
  <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
    <legend
      style={{ fontSize: 'var(--text-caption)', fontWeight: 700, marginBottom: 'var(--space-xs)' }}
    >
      {label}
    </legend>
    <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <label
            key={opt.value}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              padding: 'var(--space-sm) var(--space-md)',
              minHeight: 48,
              border: `2px solid ${selected ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
              backgroundColor: selected ? 'var(--color-primary)' : 'transparent',
              color: selected ? 'var(--color-text-on-primary)' : 'var(--color-text-primary)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontSize: 'var(--text-body)',
              fontWeight: 700,
            }}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              style={{ position: 'absolute', left: -9999 }}
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  </fieldset>
);

/**
 * Clears every Cache API entry whose URL points at a known model host. Forces
 * the next worker init to re-download. Reports what it deleted.
 */
/**
 * Hosts that serve cached AI model weights. Includes:
 * - huggingface.co — config + tokenizer files + small assets
 * - cdn-lfs.{huggingface.co,hf.co} — legacy LFS-stored model files
 * - cas-bridge.xethub.hf.co — current HF Xet content-addressed storage
 *   (where Gemma 4 / Whisper / most current model weights live)
 */
const MODEL_HOSTS = [
  'huggingface.co',
  'cdn-lfs.huggingface.co',
  'cdn-lfs.hf.co',
  'cas-bridge.xethub.hf.co',
] as const;

const ClearModelsButton = (): ReactNode => {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | undefined>(undefined);

  const clear = async (): Promise<void> => {
    setBusy(true);
    setResult(undefined);
    try {
      let deleted = 0;
      const cacheNames = await window.caches.keys();
      for (const name of cacheNames) {
        const cache = await window.caches.open(name);
        const requests = await cache.keys();
        for (const req of requests) {
          if (MODEL_HOSTS.some((host) => req.url.includes(host))) {
            const ok = await cache.delete(req);
            if (ok) deleted++;
          }
        }
      }
      setResult(
        deleted === 0
          ? 'Nothing cached yet — load the tutor to download models.'
          : `Cleared ${deleted} cached file${deleted === 1 ? '' : 's'}. Next tutor session will re-download.`,
      );
    } catch (err) {
      setResult(`Couldn't clear cache: ${err instanceof Error ? err.message : 'unknown error'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
      <button
        type="button"
        onClick={() => void clear()}
        disabled={busy}
        style={{
          minHeight: 48,
          padding: 'var(--space-sm) var(--space-lg)',
          backgroundColor: 'var(--color-bg-surface)',
          color: 'var(--color-danger)',
          border: '2px solid var(--color-danger)',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-default)',
          fontSize: 'var(--text-body)',
          fontWeight: 700,
          cursor: busy ? 'not-allowed' : 'pointer',
          opacity: busy ? 0.5 : 1,
          alignSelf: 'flex-start',
        }}
      >
        {busy ? 'Clearing…' : 'Clear cached AI models'}
      </button>
      {result ? (
        <p
          style={{
            margin: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
          }}
        >
          {result}
        </p>
      ) : null}
    </div>
  );
};

export default SettingsPage;
