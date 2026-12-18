import { formatPounds } from "@/lib/money";
import { agentKeep, fusionKeep, keepDifference, keepExample } from "@/lib/keep-example";

function minus(amount: number) {
  return `−${formatPounds(amount)}`;
}

export function KeepComparison() {
  const agent = agentKeep();
  const fusion = fusionKeep();
  const difference = keepDifference();
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Fusion Lets vs estate agents</p>
        <h2>What you actually keep each year</h2>
        <p>Example based on a £24,000 gross annual market rent.</p>
        <div className="keep">
          <article>
            <h3>High-street letting agent</h3>
            <dl>
              <div className="row">
                <dt>Gross market rent</dt>
                <dd>{formatPounds(keepExample.market)}</dd>
              </div>
              <div className="row">
                <dt>Management (15% + VAT)</dt>
                <dd>{minus(keepExample.management)}</dd>
              </div>
              <div className="row">
                <dt>Void (1 month in 18, amortised)</dt>
                <dd>{minus(keepExample.voidCost)}</dd>
              </div>
              <div className="row">
                <dt>Referencing and inventory</dt>
                <dd>{minus(keepExample.referencing)}</dd>
              </div>
              <div className="row">
                <dt>Minor maintenance per year</dt>
                <dd>{minus(keepExample.maintenance)}</dd>
              </div>
            </dl>
            <p className="total">
              <span>You actually keep</span>
              <strong>{formatPounds(agent)}</strong>
            </p>
            <p className="note">Best case, assumes zero arrears and no court fees.</p>
          </article>
          <article className="fusion">
            <h3>Fusion Lets guaranteed</h3>
            <dl>
              <div className="row">
                <dt>Guaranteed rent (£1,650 a month)</dt>
                <dd>{formatPounds(fusion)}</dd>
              </div>
              <div className="row">
                <dt>Commission, setup and inventory</dt>
                <dd>{formatPounds(0)}</dd>
              </div>
              <div className="row">
                <dt>Void deductions</dt>
                <dd>{formatPounds(0)}</dd>
              </div>
              <div className="row">
                <dt>Minor maintenance absorption</dt>
                <dd>{formatPounds(0)}</dd>
              </div>
              <div className="row">
                <dt>Arrears and court-fee exposure</dt>
                <dd>{formatPounds(0)}</dd>
              </div>
            </dl>
            <p className="total">
              <span>You actually keep</span>
              <strong>{formatPounds(fusion)}</strong>
            </p>
            <p className="note">Paid in full and on time every month, guaranteed.</p>
          </article>
        </div>
        <p className="keep-foot">
          That’s <strong>{formatPounds(difference)}</strong> more in your pocket every year with Fusion Lets.
        </p>
        <p className="note">Figures are illustrative and before tax, finance and costs not shown.</p>
      </div>
    </section>
  );
}
