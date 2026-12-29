import type { Metadata } from "next";
import { Page } from "@/components/page";
import { SITE } from "@/domain/describe";

export const metadata: Metadata = {
  title: "For agents",
  description: "Let your assistant search Kite over MCP, JSON or Markdown. No sign-in.",
};

export default function Agents() {
  return (
    <Page title="Let your agent scroll">
      <p>Your assistant can search Kite for you, so you never have to open it. It sees what you see, with sources.</p>
      <h2>Ask it something like</h2>
      <p>“Find me a phone-free sauna in Austin for under $50.”</p>
      <h2>Connect it</h2>
      <p>Add this MCP server to Claude, or anything else that supports MCP. It’s read-only and needs no sign-in.</p>
      <pre tabIndex={0}><code>{`${SITE}/mcp`}</code></pre>
      <p>In Claude Code:</p>
      <pre tabIndex={0}><code>{`claude mcp add --transport http kite ${SITE}/mcp`}</code></pre>
      <h2>Without MCP</h2>
      <ul className="list-disc pl-5">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a JSON response, not a page */}
        <li><a className="underline" href="/api/places?phone=fully">JSON</a>, described by an <a className="underline" href="/openapi.json">OpenAPI file</a></li>
        <li>Markdown: add <code>.md</code> to any place’s address, like <a className="underline" href="/austin/bathe.md">/austin/bathe.md</a></li>
        <li>Everything on one page: <a className="underline" href="/llms.txt">llms.txt</a></li>
      </ul>
      <p>Agents can’t book or join the pass list. Those need you.</p>
    </Page>
  );
}
