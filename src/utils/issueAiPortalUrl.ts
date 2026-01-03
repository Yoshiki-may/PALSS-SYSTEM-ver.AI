import { getSupabaseClient } from './supabase';
import { getPublicAppBaseUrl } from './publicAppUrl';

type IssueMode = 'issue' | 'reissue';

type AiPortalRpcResult = {
  token: string;
  portal_id: string;
  expires_at: string;
};

export async function issueAiPortalUrl(clientId: string, mode: IssueMode) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const envMode = import.meta.env.MODE ?? '';
    if (envMode === 'development') {
      const fallbackToken = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      return {
        url: `${getPublicAppBaseUrl()}/hearing?token=${fallbackToken}`,
        expiresAt,
        portalId: null,
      };
    }
    throw new Error('Supabase config is missing');
  }

  const rpcName = mode === 'reissue' ? 'rpc_reissue_ai_portal' : 'rpc_issue_ai_portal';
  const { data, error } = await supabase.rpc(rpcName, { p_client_id: clientId });
  if (error) {
    const message = error.message ?? '';
    if (mode === 'issue' && message.toLowerCase().includes('active') && message.toLowerCase().includes('exists')) {
      console.warn('[issueAiPortalUrl] active portal exists, falling back to reissue');
      const reissue = await supabase.rpc('rpc_reissue_ai_portal', { p_client_id: clientId });
      if (reissue.error) {
        throw new Error(reissue.error.message);
      }
      const reissueResult = reissue.data as AiPortalRpcResult | null;
      if (!reissueResult?.token) {
        throw new Error('AI portal token is missing');
      }
      return {
        url: `${getPublicAppBaseUrl()}/hearing?token=${reissueResult.token}`,
        expiresAt: reissueResult.expires_at,
        portalId: reissueResult.portal_id ?? null,
      };
    }
    throw new Error(message);
  }

  const result = data as AiPortalRpcResult | null;
  if (!result?.token) {
    throw new Error('AI portal token is missing');
  }

  return {
    url: `${getPublicAppBaseUrl()}/hearing?token=${result.token}`,
    expiresAt: result.expires_at,
    portalId: result.portal_id ?? null,
  };
}
