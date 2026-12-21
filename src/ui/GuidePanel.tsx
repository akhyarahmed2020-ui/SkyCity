import { Fragment } from 'preact';

export const GuidePanel = ({ v }) => (
  <>
    {/* Game guide */}
    {v.isGuide && (
      <>
        <div style="flex-shrink: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; margin-bottom: 14px">
          {v.tabs.map((t) => (
            <>
              <button type="button" class={t.cls} onClick={t.pick} aria-pressed={t.on} style="height: 46px; font-size: 20px">
                {t.name}
              </button>
            </>
          ))}
        </div>
        <div class="scroll" style="flex: 1 1 0; margin: 0 -6px; padding: 2px 6px 10px">
          {v.tCity && (
            <>
              {v.hasRun && (
                <>
                  <div style="margin-bottom: 16px">
                    <div style="font-size: 27px; padding-bottom: 4px">This island</div>
                    {v.running.map((r) => (
                      <>
                        <div style="display: flex; justify-content: space-between; gap: 10px; border-top: 2px solid #b4b4b4; padding: 5px 0; font-size: 21px">
                          <span>{r.name}</span>
                          <span>{r.val}</span>
                        </div>
                      </>
                    ))}
                  </div>
                </>
              )}
              {v.ranks.map((r) => (
                <>
                  <div style={`padding: 10px 12px; background: ${r.bg}; color: ${r.fg}; border-top: 2px solid #989898`}>
                    <div style="display: flex; justify-content: space-between; align-items: baseline">
                      <span style="font-size: 25px">{r.name}</span>
                      <span>{r.tag}</span>
                    </div>
                    <div>{r.gives}</div>
                    <div style="opacity: .85; font-size: 18px">{r.need}</div>
                  </div>
                </>
              ))}
              <div style="font-size: 27px; border-top: 2px solid #989898; padding: 14px 0 6px">Island size</div>
              {v.lands.map((q) => (
                <>
                  <div style="display: flex; justify-content: space-between; gap: 10px; border-top: 2px solid #b4b4b4; padding: 7px 0">
                    <span>
                      <span style="display: block; font-size: 21px; line-height: 1.05">{q.sq}</span>
                      <span style="font-size: 18px; color: #444444">{q.line}</span>
                    </span>
                    <span>{q.tag}</span>
                  </div>
                </>
              ))}
            </>
          )}
          {v.tBuild && (
            <>
              {v.book.map((b) => (
                <>
                  <div style="border-top: 2px solid #989898; padding: 12px 0 14px">
                    <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
                      <span style="font-size: 27px; line-height: 1">{b.name}</span>
                      <span style="font-size: 18px; color: #444444; text-align: right">{b.info}</span>
                    </div>
                    <div style="color: #444444">{b.note}</div>
                    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 16px 6px; margin-top: 10px">
                      {b.st.map((g) => (
                        <>
                          <div style="text-align: center">
                            <img src={g.src} alt="" style={`width: ${g.w}; height: ${g.h}`} />
                            <div style="line-height: 1; margin-top: 4px">{g.name}</div>
                            <div style="display: flex; justify-content: center; align-items: center; gap: 4px">
                              <svg
                                aria-hidden="true"
                                width="16"
                                height="16"
                                viewBox="0 0 12 12"
                                shape-rendering="crispEdges"
                                style="flex-shrink: 0"
                              >
                                <path d={v.ic.coin} fill="#3a3a3a" />
                              </svg>
                              {g.cost}
                            </div>
                            <div style="font-size: 17px; line-height: 1; min-height: 17px; color: #444444">{g.from}</div>
                          </div>
                        </>
                      ))}
                    </div>
                  </div>
                </>
              ))}
            </>
          )}
          {v.tRules && (
            <>
              {v.rules.map((r) => (
                <>
                  <div style="border-top: 2px solid #989898; padding: 12px 0">
                    <div style="font-size: 25px; line-height: 1.1">{r.name}</div>
                    <div style="color: #444444">{r.line}</div>
                  </div>
                </>
              ))}
            </>
          )}
          {v.tOpts && (
            <>
              <p style="margin: 0 0 12px; color: #444444">These help you test. Your game saves by itself.</p>
              <div style="display: flex; flex-direction: column; gap: 14px; padding: 2px">
                {v.options.map((o) => (
                  <>
                    <button
                      type="button"
                      class="px"
                      onClick={o.act}
                      style="min-height: 60px; padding: 0 16px; display: flex; justify-content: space-between; align-items: center; gap: 10px; text-align: left"
                    >
                      <span style="font-size: 21px">{o.name}</span>
                      <span style="text-align: right">{o.val}</span>
                    </button>
                  </>
                ))}
              </div>
            </>
          )}
        </div>
      </>
    )}
  </>
);
