import { handleMailPost } from "../src/lib/mail-endpoint/handle.js";
import { buildMail } from "../src/lib/contact/mail.js";
import { contactSchema } from "../src/lib/contact/schema.js";

const handler = {
  fetch: (request: Request): Promise<Response> =>
    handleMailPost(request, { schema: contactSchema, build: buildMail, label: "contact" }),
};

export default handler;
