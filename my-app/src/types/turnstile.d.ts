// The parts of Cloudflare Turnstile's browser API that src/components/forms/Turnstile.tsx uses.
type TurnstileRenderOptions = {
  sitekey: string;
  appearance?: 'always' | 'execute' | 'interaction-only';
  'response-field-name'?: string;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export {};
