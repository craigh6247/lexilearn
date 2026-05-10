/**
 * Browser microphone capture helper. Returns an audio Blob (webm/opus) suitable
 * for SttAdapter.transcribeBlob — which decodes via Web Audio and resamples to
 * 16 kHz mono internally.
 */

export interface VoiceRecorder {
  start(): Promise<void>;
  stop(): Promise<Blob>;
  cancel(): void;
  readonly isRecording: boolean;
}

export const createVoiceRecorder = (): VoiceRecorder => {
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];
  let recording = false;

  return {
    get isRecording() {
      return recording;
    },
    start: async () => {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.start();
      recording = true;
    },
    stop: async () => {
      if (!recorder || !stream) throw new Error('Recorder not started');
      const r = recorder;
      const s = stream;
      recording = false;
      const blob = await new Promise<Blob>((resolve) => {
        r.onstop = () => resolve(new Blob(chunks, { type: r.mimeType || 'audio/webm' }));
        r.stop();
      });
      for (const t of s.getTracks()) t.stop();
      stream = null;
      recorder = null;
      return blob;
    },
    cancel: () => {
      if (stream) for (const t of stream.getTracks()) t.stop();
      stream = null;
      recorder = null;
      chunks = [];
      recording = false;
    },
  };
};
