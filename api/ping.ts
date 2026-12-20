export default {
  async fetch(request: Request) {
    void request;
    return Response.json({ ok: true });
  },
};
