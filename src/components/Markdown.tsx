import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

// Renders user-submitted markdown to safe HTML.
// rehype-sanitize strips dangerous tags/attributes (e.g. <script>).
export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none prose-headings:font-bold prose-headings:text-white prose-a:text-brand-300 prose-strong:text-white prose-img:rounded-xl prose-pre:bg-black/50 prose-pre:ring-1 prose-pre:ring-white/10 prose-blockquote:border-brand-500 prose-code:text-brand-200">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
