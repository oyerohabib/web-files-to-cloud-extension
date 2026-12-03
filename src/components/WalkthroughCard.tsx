import { Button } from "./ui";

const LOOM_SHARE_URL = "https://www.loom.com/share/6b657a5a93bc4169b24ab6892ed2fe81";
const LOOM_EMBED_URL = "https://www.loom.com/embed/6b657a5a93bc4169b24ab6892ed2fe81";

export function WalkthroughCard({ onHide }: { onHide: () => void }) {
  return (
    <section className="panel" id="walkthrough">
      <div className="panel-header">
        <div>
          <div className="section-title">How to use Web Saver</div>
          <div className="muted">A short walkthrough of connecting Dropbox and saving a file.</div>
        </div>
        <Button onClick={onHide} variant="secondary">
          Hide
        </Button>
      </div>
      <div className="stack">
        <div className="walkthrough-frame">
          <iframe
          allow="fullscreen"
          referrerPolicy="no-referrer"
            src={LOOM_EMBED_URL}
            title="Web Files to Cloud: Upload Design Assets Directly to Cloud"
          />
        </div>
        <div className="muted">
          <a href={LOOM_SHARE_URL} rel="noopener noreferrer" target="_blank">
            Open on Loom
          </a>
        </div>
      </div>
    </section>
  );
}
