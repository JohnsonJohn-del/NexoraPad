import { createClient } from '@/lib/supabase/server';
import { decryptToken } from '@/lib/security/encryption';
import { ShopifyGraphQLClient } from './graphql-client';

export class ShopifyContextEnforcer {
  /**
   * Resolves and verifies an authorized Shopify client for an authenticated user and store domain.
   * Throws an error if the store does not belong to the user or is inactive.
   * Prevents cross-tenant IDOR / confused deputy attacks.
   */
  static async forStore(userId: string, shopDomain: string): Promise<{
    client: ShopifyGraphQLClient;
    integrationId: string;
    shopDomain: string;
  }> {
    if (!userId || !shopDomain) {
      throw new Error('Forbidden: User ID and shop domain are required to establish Shopify context.');
    }

    const cleanDomain = shopDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
    const supabase = await createClient();

    // Enforce database-level tenant isolation: user_id must match authenticated caller
    const { data: integration, error } = await supabase
      .from('store_integrations')
      .select('id, user_id, shop_domain, access_token, is_active')
      .eq('user_id', userId)
      .eq('shop_domain', cleanDomain)
      .eq('platform', 'shopify')
      .maybeSingle();

    if (error || !integration) {
      throw new Error(
        `Forbidden: Shopify store '${cleanDomain}' is not connected to your NexoraPad account or access is denied.`
      );
    }

    if (!integration.is_active) {
      throw new Error(`Integration for '${cleanDomain}' is inactive. Reauthorization required.`);
    }

    // Resolve token: decrypt if encrypted JSON payload, else handle raw token
    let plainToken = integration.access_token;
    try {
      if (integration.access_token.startsWith('{') && integration.access_token.includes('cipherText')) {
        const payload = JSON.parse(integration.access_token);
        plainToken = decryptToken(payload);
      }
    } catch (decryptErr) {
      // Fallback to existing raw token for backwards compatibility
      plainToken = integration.access_token;
    }

    const client = new ShopifyGraphQLClient(cleanDomain, plainToken);

    return {
      client,
      integrationId: integration.id,
      shopDomain: cleanDomain,
    };
  }
}
