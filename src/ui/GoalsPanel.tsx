import { Fragment } from 'preact';

export const GoalsPanel = ({ v }) => (
  <>
    {/* Next goals */}
    {v.isGoals && (
      <>
        <div
          class="scroll"
          style={`max-height: calc(${v.vh} - var(--top) - var(--bottom) - 250px); margin-right: -6px; padding-right: 6px`}
        >
          {v.hasTip && (
            <>
              <div style="border: 2px solid #5a5a5a; padding: 9px 11px; margin-bottom: 14px; font-size: 21px; line-height: 1.1">
                {v.tip}
              </div>
            </>
          )}
          {v.paths.map((p) => (
            <>
              <div style="border-top: 2px solid #989898; padding: 12px 0 16px">
                <div style="font-size: 27px; line-height: 1">{p.title}</div>
                <div style="color: #444444; margin: 2px 0 8px">{p.sub}</div>
                {p.rows.map((r) => (
                  <>
                    <div style="display: flex; align-items: center; gap: 10px; padding: 4px 0; font-size: 22px">
                      <span style="width: 20px; height: 20px; border: 3px solid #3a3a3a; padding: 2px">
                        <span style={`display: block; width: 10px; height: 10px; background: ${r.tick}`}></span>
                      </span>
                      <span style="flex-grow: 1">{r.name}</span>
                      <span>{r.val}</span>
                    </div>
                  </>
                ))}
                <button
                  type="button"
                  class={p.cls}
                  onClick={p.act}
                  aria-disabled={p.off}
                  style="width: 100%; height: 54px; margin-top: 10px; font-size: 23px"
                >
                  {p.cta}
                </button>
              </div>
            </>
          ))}
          {v.allDone && (
            <>
              <p style="margin: 0 0 14px">This island is complete. Open the map to settle a new one.</p>
              <button type="button" class="ink" onClick={v.openMap} style="height: 56px; font-size: 23px">
                Open the map
              </button>
            </>
          )}
        </div>
      </>
    )}
  </>
);
