/** schema.org JSON-LD script. `<` is escaped as \u003c so content can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // react-ok: RX-02 serialised structured data from typed content; "<" escaped so it cannot close the tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
