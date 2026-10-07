export interface ShopifyGraphQLThrottleStatus {
  maximumAvailable: number;
  currentlyAvailable: number;
  restoreRate: number;
}

export interface ShopifyGraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{ message: string; locations?: any[]; path?: string[] }>;
  extensions?: {
    cost?: {
      requestedQueryCost: number;
      actualQueryCost: number;
      throttleStatus: ShopifyGraphQLThrottleStatus;
    };
  };
}

export class ShopifyGraphQLClient {
  private shopDomain: string;
  private accessToken: string;
  private apiVersion: string;

  constructor(shopDomain: string, accessToken: string, apiVersion = '2025-01') {
    this.shopDomain = shopDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    this.accessToken = accessToken;
    this.apiVersion = apiVersion;
  }

  get endpoint(): string {
    return `https://${this.shopDomain}/admin/api/${this.apiVersion}/graphql.json`;
  }

  /**
   * Executes a GraphQL query against the authenticated Shopify Admin API with:
   * 1. Query cost tracking
   * 2. Automatic retry with exponential backoff on HTTP 429
   */
  async query<T = any>(
    queryStr: string,
    variables?: Record<string, any>,
    maxRetries = 3
  ): Promise<ShopifyGraphQLResponse<T>> {
    let attempt = 0;
    let delay = 1000;

    while (attempt < maxRetries) {
      try {
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': this.accessToken,
          },
          body: JSON.stringify({ query: queryStr, variables }),
        });

        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          const waitTime = retryAfter ? parseFloat(retryAfter) * 1000 : delay;
          console.warn(`[Shopify 429 Rate Limit] Store ${this.shopDomain}. Backing off for ${waitTime}ms.`);
          await new Promise((res) => setTimeout(res, waitTime));
          attempt++;
          delay *= 2;
          continue;
        }

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Shopify GraphQL HTTP error ${response.status}: ${errText}`);
        }

        const json: ShopifyGraphQLResponse<T> = await response.json();

        // Check if query had throttled error in extensions
        if (json.errors?.some((e) => e.message.toLowerCase().includes('throttled'))) {
          console.warn(`[Shopify Query Cost Throttled] Store ${this.shopDomain}. Retrying in ${delay}ms...`);
          await new Promise((res) => setTimeout(res, delay));
          attempt++;
          delay *= 2;
          continue;
        }

        return json;
      } catch (err: any) {
        attempt++;
        if (attempt >= maxRetries) {
          throw err;
        }
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2;
      }
    }

    throw new Error(`Failed Shopify GraphQL query after ${maxRetries} attempts.`);
  }

  /**
   * Fetch core shop details to verify store authenticity and retrieve canonical Shop GID
   */
  async getShopDetails(): Promise<{ id: string; name: string; myshopifyDomain: string; email: string }> {
    const query = `
      query GetShopDetails {
        shop {
          id
          name
          myshopifyDomain
          email
        }
      }
    `;

    const res = await this.query<{ shop: { id: string; name: string; myshopifyDomain: string; email: string } }>(query);
    if (!res.data?.shop) {
      throw new Error(`Could not fetch shop details from ${this.shopDomain}: ${JSON.stringify(res.errors)}`);
    }

    return res.data.shop;
  }
}
