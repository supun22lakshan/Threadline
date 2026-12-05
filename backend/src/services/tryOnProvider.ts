export interface TryOnInput {
  personImageDataUrl: string;
  garmentImageUrl: string;
  garmentName: string;
}

export interface TryOnResult {
  mode: 'provider' | 'simulation';
  previewImageUrl: string | null;
  message: string;
}

export interface TryOnProvider {
  generate(input: TryOnInput): Promise<TryOnResult>;
}

export class SimulationTryOnProvider implements TryOnProvider {
  async generate(): Promise<TryOnResult> {
    return {
      mode: 'simulation',
      previewImageUrl: null,
      message: 'Simulation mode: use the on-screen garment overlay as a style preview. This is not an AI-generated fitting result.',
    };
  }
}

export class HttpTryOnProvider implements TryOnProvider {
  constructor(private readonly endpoint: string, private readonly apiKey: string) {}

  async generate(input: TryOnInput): Promise<TryOnResult> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(20000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error(`Try-on provider returned HTTP ${response.status}`);
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object' ||
        typeof (payload as Record<string, unknown>)['previewImageUrl'] !== 'string') {
      throw new Error('Try-on provider returned an invalid response');
    }
    const previewImageUrl = (payload as Record<string, unknown>)['previewImageUrl'] as string;
    if (!previewImageUrl.startsWith('https://')) throw new Error('Try-on provider must return an HTTPS preview URL');
    return {
      mode: 'provider',
      previewImageUrl,
      message: 'AI preview generated. Results are visual estimates, not guaranteed fit or sizing advice.',
    };
  }
}

export function createTryOnProvider(): TryOnProvider {
  const endpoint = process.env.TRYON_PROVIDER_URL;
  const apiKey = process.env.TRYON_API_KEY;
  if (endpoint && apiKey && endpoint.startsWith('https://')) {
    return new HttpTryOnProvider(endpoint, apiKey);
  }
  return new SimulationTryOnProvider();
}
