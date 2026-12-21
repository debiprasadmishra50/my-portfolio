import { handleMailPost } from "../src/lib/mail-endpoint/handle.js";
import { buildQuoteMail } from "../src/lib/quote/mail.js";
import { serviceSlugs } from "../src/content/services.js";
import { createQuoteSchema } from "../src/lib/quote/schema.js";

const schema = createQuoteSchema(serviceSlugs);

const handler = {
  fetch: (request: Request): Promise<Response> =>
    handleMailPost(request, { schema, build: buildQuoteMail, label: "quote" }),
};

export default handler;
