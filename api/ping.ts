const handler = {
  async fetch(request: Request) {
    void request;
    return Response.json({ ok: true });
  },
};

export default handler;
