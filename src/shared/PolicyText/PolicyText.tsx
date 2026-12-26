import { parsePolicyText } from "./policyBlocks";
import "./PolicyText.css";

export function PolicyText({ content, className = "policy-text" }: { content: string; className?: string }) {
  return (
    <div className={className}>
      {parsePolicyText(content).map((b, i) =>
        b.type === "h" ? (
          <h2 key={i}>{b.text}</h2>
        ) : b.type === "ul" ? (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}
