import { createToolHandler, defineTool, type InputSchemaMetaType, type OutputSchemaMetaType, type SecretSchemaMetaType } from '@fastgpt-plugin/sdk-factory';
import z from 'zod';
import { shorten } from './src/client.ts';

const handler = createToolHandler({
  secretSchema: z.object({
    apiKey: z.string().min(1).meta({ title: 'Ace Data Cloud API key', description: 'Application key without Bearer.', isSecret: true } satisfies SecretSchemaMetaType)
  }),
  inputSchema: z.object({
    url: z.string().trim().min(1).meta({ title: 'Public destination URL', description: 'One shareable HTTP or HTTPS URL.', isToolParam: true } satisfies InputSchemaMetaType),
    confirmed: z.boolean().default(false).meta({ title: 'Confirm link creation', description: 'Enable after confirming the destination can be shared.' } satisfies InputSchemaMetaType)
  }),
  outputSchema: z.object({
    shortUrl: z.string().meta({ title: 'Short link' } satisfies OutputSchemaMetaType),
    traceId: z.string().meta({ title: 'Trace ID' } satisfies OutputSchemaMetaType)
  }),
  handler: async (input, ctx) => shorten(input, ctx.secrets?.apiKey ?? '')
});

export default defineTool({
  manifest: {
    pluginId: 'acedataShortUrl',
    version: '0.1.1',
    name: { en: 'Ace Data Cloud Short URL', 'zh-CN': 'Ace Data Cloud 短链接' },
    description: { en: 'Create a shareable short link from one confirmed destination URL.', 'zh-CN': '确认一个可公开分享的目标网址后创建短链接。' },
    versionDescription: { en: 'Update bundled Zod to 4.6.6', 'zh-CN': '升级包内 Zod 至 4.6.6' },
    author: 'Ace Data Cloud',
    repoUrl: 'https://github.com/AceDataCloud/ShortURLFastGPT',
    tutorialUrl: 'https://github.com/AceDataCloud/ShortURLFastGPT#quick-start',
    tags: ['tools'],
    permission: []
  },
  handler
});
