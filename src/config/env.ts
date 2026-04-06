export const env = {
  adobeReactor: {
    clientId: process.env.ADOBE_CLIENT_ID ?? "",
    clientSecret: process.env.ADOBE_CLIENT_SECRET ?? "",
    orgId: process.env.ADOBE_ORG_ID ?? "",
    accessToken: process.env.ADOBE_ACCESS_TOKEN ?? "",
    baseUrl:
      process.env.ADOBE_REACTOR_BASE_URL ??
      "https://reactor.adobe.io",
  },
  openRouter: {
    apiKey: process.env.OPENROUTER_API_KEY ?? "",
    baseUrl: "https://openrouter.ai/api/v1",
    model: process.env.OPENROUTER_MODEL ?? "anthropic/claude-sonnet-4",
  },
};
