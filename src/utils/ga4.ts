import {
    GA4_PROPERTY_ID,
    GCP_PROJECT_NUMBER,
    GCP_WORKLOAD_IDENTITY_POOL_ID,
    GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID,
    GCP_SERVICE_ACCOUNT_EMAIL,
} from 'astro:env/server';
import type { protos } from '@google-analytics/data';
import { createGa4Runner, type Ga4Connection } from './ga4Runner';

type RunReportRequest = protos.google.analytics.data.v1beta.IRunReportRequest;
type RunReportResponse = protos.google.analytics.data.v1beta.IRunReportResponse;

export { GA4_PROPERTY_ID };

// PVデータは鮮度不要なので Vercel CDN に1時間キャッシュさせ、
// GA4 Data API のクォータ消費と関数実行数を抑える
export const GA4_CACHE_CONTROL = 'public, s-maxage=3600, stale-while-revalidate=86400';

// 未設定・障害時は短時間だけキャッシュし、外部APIへの再試行集中を避ける
export const GA4_DEGRADED_CACHE_CONTROL = 'public, s-maxage=60, stale-while-revalidate=300';

/**
 * GA4 を叩ける構成かどうか。
 * 未設定(ローカル等)や開発モードでは各エンドポイントがダミーデータへフォールバックする。
 */
export function isGA4Configured(): boolean {
    if (import.meta.env.DEV) return false;
    if (!GA4_PROPERTY_ID || !GCP_PROJECT_NUMBER) return false;
    if (!GCP_SERVICE_ACCOUNT_EMAIL) {
        // SAメールはリポジトリにフォールバック値を置かない方針。未設定は構成ミスとしてログに残す
        console.error('GCP_SERVICE_ACCOUNT_EMAIL is not set; falling back to dummy data');
        return false;
    }
    return true;
}

/**
 * Vercel OIDC + Workload Identity Federation で認証した GA4 Data API への接続を作る。
 * Vercel の OIDC トークンは、アクセストークンを更新するたびに、そのときのリクエストから取得する。
 */
async function connect(): Promise<Ga4Connection<RunReportRequest, RunReportResponse>> {
    const { getVercelOidcToken } = await import('@vercel/oidc');
    const { ExternalAccountClient } = await import('google-auth-library');

    const poolId = GCP_WORKLOAD_IDENTITY_POOL_ID || 'portfolio-vercel';
    const providerId = GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID || 'portfolio-vercel';

    const authClient = ExternalAccountClient.fromJSON({
        type: 'external_account',
        audience: `//iam.googleapis.com/projects/${GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${poolId}/providers/${providerId}`,
        subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
        token_url: 'https://sts.googleapis.com/v1/token',
        service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${GCP_SERVICE_ACCOUNT_EMAIL}:generateAccessToken`,
        subject_token_supplier: {
            getSubjectToken: () => getVercelOidcToken(),
        },
    });
    if (!authClient) throw new Error('GA4 の認証クライアントを作成できませんでした');
    authClient.scopes = ['https://www.googleapis.com/auth/analytics.readonly'];

    const { BetaAnalyticsDataClient } = await import('@google-analytics/data');
    const client = new BetaAnalyticsDataClient({ authClient: authClient as any });

    return {
        authorize: () => authClient.getAccessToken(),
        report: async (request, timeoutMs) => {
            const [response] = await client.runReport(request, { timeout: timeoutMs });
            return response;
        },
        close: () => client.close(),
    };
}

/**
 * GA4 のレポートを取得する。接続は関数インスタンス内で使い回し、時間がかかりすぎたら例外を投げる。
 * isGA4Configured() が true のときのみ呼ぶこと。
 */
export const runGA4Report = createGa4Runner({
    connect,
    // トークンや問い合わせの内容は記録しない
    log: (entry) => (entry.result === 'ok' ? console.info : console.warn)(JSON.stringify(entry)),
});
