import { Fragment } from 'preact';

export const ItemPanel = ({ v }) => (
  <>
    {/* Building panel */}
    {v.isItem && (
      <>
        <div style="display: grid; grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr); align-items: center; gap: 6px; background: #c6c6c6; padding: 14px 8px 12px">
          <div style="text-align: center">
            <span style="display: flex; align-items: flex-end; justify-content: center; min-height: 90px">
              <img src={v.now.src} alt="" style={`width: ${v.now.w}; height: ${v.now.h}`} />
            </span>
            <div style="font-size: 22px; line-height: 1; margin-top: 8px">{v.now.name}</div>
            <div>{v.now.line}</div>
          </div>
          {v.hasNext && (
            <>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
                <path d={v.ic.play} fill="#3a3a3a" />
              </svg>
              <div style="text-align: center; align-self: end">
                <span style={`display: flex; align-items: flex-end; justify-content: center; min-height: 90px; opacity: ${v.next.op}`}>
                  <img src={v.next.src} alt="" style={`width: ${v.next.w}; height: ${v.next.h}`} />
                </span>
                <div style="font-size: 22px; line-height: 1; margin-top: 8px">{v.next.name}</div>
                <div>{v.next.line}</div>
              </div>
            </>
          )}
        </div>
        {v.hasStatus && (
          <>
            <div style="border: 2px solid #5a5a5a; padding: 8px 10px; margin-top: 12px; text-align: center; font-size: 21px">
              {v.status}
            </div>
          </>
        )}
        <div style="display: flex; gap: 14px; margin-top: 18px">
          <button type="button" class="px" onClick={v.startMove} style="flex: 1 1 0; height: 58px; font-size: 23px">
            Move
          </button>
          {v.canClear && (
            <>
              <button type="button" class="px" onClick={v.clear} style="flex: 1 1 0; height: 58px; font-size: 23px">
                Clear
              </button>
            </>
          )}
          <button
            type="button"
            class={v.upCls}
            onClick={v.upgrade}
            aria-disabled={v.upOff}
            style="flex: 2 1 0; height: 58px; font-size: 22px"
          >
            {v.upLabel}
          </button>
        </div>
      </>
    )}
  </>
);
