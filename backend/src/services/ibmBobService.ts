/**
 * IBM Bob (watsonx.ai) Service Integration
 * Provides AI-powered analysis using IBM's watsonx.ai platform
 */

export interface IBMBobConfig {
  apiKey: string;
  endpoint: string;
  projectId: string;
  modelId?: string;
}

export interface WatsonRequest {
  model_id: string;
  input: string;
  parameters: {
    max_new_tokens: number;
    temperature: number;
    top_p?: number;
    top_k?: number;
  };
  project_id: string;
}

export interface WatsonResponse {
  results: Array<{
    generated_text: string;
    generated_token_count: number;
    input_token_count: number;
  }>;
}

export class IBMBobService {
  private config: IBMBobConfig;
  private defaultModelId = 'ibm/granite-13b-chat-v2';

  constructor() {
    // Load configuration from environment variables
    this.config = {
      apiKey: process.env.IBM_WATSONX_API_KEY || '',
      endpoint: process.env.IBM_WATSONX_ENDPOINT || 'https://us-south.ml.cloud.ibm.com',
      projectId: process.env.IBM_WATSONX_PROJECT_ID || '',
      modelId: process.env.IBM_WATSONX_MODEL_ID || this.defaultModelId,
    };
  }

  /**
   * Check if IBM Bob is configured and available
   */
  isAvailable(): boolean {
    return !!(this.config.apiKey && this.config.projectId);
  }

  /**
   * Analyze repository using IBM watsonx.ai
   */
  async analyze(prompt: string): Promise<string> {
    if (!this.isAvailable()) {
      throw new Error('IBM Bob is not configured. Please set IBM_WATSONX_API_KEY and IBM_WATSONX_PROJECT_ID');
    }

    console.log('[IBM Bob] 🤖 Calling IBM watsonx.ai...');
    console.log(`[IBM Bob] Model: ${this.config.modelId}`);
    console.log(`[IBM Bob] Endpoint: ${this.config.endpoint}`);

    try {
      const request = this.buildWatsonRequest(prompt);
      const response = await this.callWatsonAPI(request);
      const result = this.handleWatsonResponse(response);

      console.log('[IBM Bob] ✅ Analysis complete');
      return result;

    } catch (error: any) {
      console.error('[IBM Bob] ❌ Error:', error.message);
      throw new Error(`IBM Bob analysis failed: ${error.message}`);
    }
  }

  /**
   * Build Watson API request
   */
  private buildWatsonRequest(prompt: string): WatsonRequest {
    return {
      model_id: this.config.modelId || this.defaultModelId,
      input: prompt,
      parameters: {
        max_new_tokens: 2000,
        temperature: 0.7,
        top_p: 0.9,
        top_k: 50,
      },
      project_id: this.config.projectId,
    };
  }

  /**
   * Call Watson API
   */
  private async callWatsonAPI(request: WatsonRequest): Promise<WatsonResponse> {
    const url = `${this.config.endpoint}/ml/v1/text/generation?version=2023-05-29`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Accept': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Watson API error (${response.status}): ${errorText}`);
    }

    return await response.json() as WatsonResponse;
  }

  /**
   * Handle Watson API response
   */
  private handleWatsonResponse(response: WatsonResponse): string {
    if (!response.results || response.results.length === 0) {
      throw new Error('No results from Watson API');
    }

    const result = response.results[0];
    console.log(`[IBM Bob] Generated ${result.generated_token_count} tokens`);
    console.log(`[IBM Bob] Input tokens: ${result.input_token_count}`);

    return result.generated_text;
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      available: this.isAvailable(),
      endpoint: this.config.endpoint,
      modelId: this.config.modelId,
      configured: {
        apiKey: !!this.config.apiKey,
        projectId: !!this.config.projectId,
      },
    };
  }
}

// Made with Bob