import { Fragment } from 'preact';

export const BuildPanel = ({ v }) => (
  <>
    {/* Build menu */}
    {v.isBuild && (
      <>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 11px">
          {v.seeds.map((s) => (
            <>
              <button
                type="button"
                class="px"
                onClick={s.pick}
                aria-label={s.aria}
                style="height: 134px; padding: 8px 3px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end"
              >
                <span
                  style={`display: flex; align-items: flex-end; justify-content: center; height: 66px; width: 100%; overflow: hidden; opacity: ${s.op}`}
                >
                  <img src={s.src} alt="" style={`width: ${s.w}; height: ${s.h}`} />
                </span>
                <strong style="font-size: 20px; font-weight: 400; margin-top: 4px">{s.name}</strong>
                <span style="display: flex; align-items: center; gap: 4px">
                  {s.coin && (
                    <>
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12" shape-rendering="crispEdges">
                        <path d={v.ic.coin} fill="#3a3a3a" />
                      </svg>
                    </>
                  )}
                  {s.cost}
                </span>
              </button>
            </>
          ))}
          <div style="height: 134px; grid-column: span 3; border: 2px dashed #5a5a5a; display: grid; place-items: center; text-align: center; color: #4a4a4a">
            More buildings to come
          </div>
        </div>
      </>
    )}
  </>
);
