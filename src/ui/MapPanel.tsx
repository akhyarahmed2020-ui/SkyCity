import { Fragment } from 'preact';

export const MapPanel = ({ v }) => (
  <>
    {/* Islands */}
    {v.isMap && (
      <>
        <div
          class="scroll"
          style={`flex: 1 1 0; background: #3a3a3a ${v.seaBg}; image-rendering: pixelated; padding: 14px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-content: start`}
        >
          {v.islands.map((q) => (
            <>
              <button
                type="button"
                onClick={q.go}
                style="background: transparent; color: #dcdcdc; min-height: 212px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px"
              >
                <img src={q.src} alt="" style={`width: ${q.w}; height: ${q.h}; margin: auto`} />
                <span class="px" style="width: 100%; padding: 8px 4px; text-align: center">
                  <span style="display: block; font-size: 22px; line-height: 1">{q.name}</span>
                  <span style="display: block; font-size: 18px">{q.line}</span>
                  <span style="display: block; font-size: 18px; text-decoration: underline">{q.tag}</span>
                </span>
              </button>
            </>
          ))}
          <button
            type="button"
            class={v.newCls}
            onClick={v.openShape}
            aria-disabled={v.newOff}
            style="min-height: 150px; align-self: end; padding: 12px 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px"
          >
            <svg aria-hidden="true" width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges" style="flex-shrink: 0">
              <path d={v.ic.plus} fill="#3a3a3a" />
            </svg>
            <span style="font-size: 22px; line-height: 1">New island</span>
            <span style="font-size: 18px; line-height: 1.05">{v.newLine}</span>
          </button>
        </div>
      </>
    )}
    {v.isShape && (
      <>
        <div
          class="scroll"
          style="flex: 1 1 0; background: #3a3a3a; padding: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-content: start"
        >
          {v.shapes.map((q) => (
            <>
              <button
                type="button"
                onClick={q.pick}
                aria-pressed={q.on}
                style={`background: transparent; color: #dcdcdc; border: ${q.ring}; min-height: 156px; padding: 8px 4px; display: flex; flex-direction: column; align-items: center`}
              >
                <img src={q.src} alt="" style={`width: ${q.w}; height: ${q.h}; flex-shrink: 0; margin: auto`} />
                <span style="font-size: 22px; line-height: 1; margin-top: 6px">{q.name}</span>
                <span style="font-size: 18px; line-height: 1.05">{q.line}</span>
              </button>
            </>
          ))}
        </div>
        <button type="button" class="ink" onClick={v.settle} style="flex-shrink: 0; height: 58px; margin-top: 16px; font-size: 23px">
          {v.settleLabel}
        </button>
      </>
    )}
  </>
);
