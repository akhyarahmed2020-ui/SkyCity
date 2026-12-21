import { Fragment } from 'preact';

export const Hud = ({ v }) => (
  <>
    {/* Top bar */}
    <div style="position: absolute; left: 14px; right: 14px; top: var(--top); display: flex; justify-content: space-between; gap: 14px; pointer-events: none">
      <div class="px" aria-label="Coins" style="height: 50px; padding: 0 12px 0 10px; display: flex; align-items: center; gap: 7px">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
          <path d={v.ic.coin} fill="#3a3a3a" />
        </svg>
        <span style="display: flex; gap: 2px">
          {v.coinDigits.map((d) => (
            <>
              <span style="width: 18px; height: 28px; background: #3a3a3a; color: #dcdcdc; font-size: 28px; line-height: 27px; text-align: center">
                {d.c}
              </span>
            </>
          ))}
        </span>
      </div>
      <button
        type="button"
        class="px"
        onClick={v.openCity}
        aria-label={`Civilisation level: ${v.rankName}`}
        style="height: 50px; width: 172px; padding: 0 13px; pointer-events: auto; text-align: left"
      >
        <span style="display: flex; justify-content: space-between; align-items: baseline">
          <strong style="font-size: 23px; font-weight: 400">{v.rankName}</strong>
        </span>
        <span style="display: block; font-size: 18px; line-height: 1">{v.peopleLine}</span>
      </button>
    </div>
    {v.showGoals && (
      <>
        <button
          type="button"
          class="px"
          onClick={v.openGoals}
          aria-label="Next goals"
          style="position: absolute; left: 14px; right: 14px; top: calc(var(--top) + 61px); padding: 6px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 4px; text-align: left"
        >
          <span style={`display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: ${v.hot1}; color: ${v.hotT1}`}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" style="flex-shrink: 0">
              <path d={v.ic.up} fill={v.hotT1} />
            </svg>
            <span style="flex-grow: 1">
              <span style="display: block; font-size: 20px; line-height: 1; white-space: nowrap">{v.gLevel}</span>
              <span style="display: block; font-size: 18px; line-height: 1.1; white-space: nowrap">{v.gLevelSub}</span>
              <span style={`display: block; height: 7px; border: 2px solid ${v.hotT1}; margin-top: 2px`}>
                <span style={`display: block; height: 3px; width: ${v.gLevelPct}; background: ${v.hotT1}`}></span>
              </span>
            </span>
          </span>
          <span style={`display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: ${v.hot2}; color: ${v.hotT2}`}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" style="flex-shrink: 0">
              <path d={v.ic.land} fill={v.hotT2} />
            </svg>
            <span style="flex-grow: 1">
              <span style="display: block; font-size: 20px; line-height: 1; white-space: nowrap">{v.gLand}</span>
              <span style="display: block; font-size: 18px; line-height: 1.1; white-space: nowrap">{v.gLandSub}</span>
              <span style={`display: block; height: 7px; border: 2px solid ${v.hotT2}; margin-top: 2px`}>
                <span style={`display: block; height: 3px; width: ${v.gLandPct}; background: ${v.hotT2}`}></span>
              </span>
            </span>
          </span>
        </button>
      </>
    )}
    {v.showToast && (
      <>
        <div
          role="status"
          style="position: absolute; left: 24px; right: 24px; top: calc(var(--top) + 140px); z-index: 3; display: flex; justify-content: center; pointer-events: none"
        >
          <div class="ink" style="padding: 10px 16px; text-align: center">
            {v.toast}
          </div>
        </div>
      </>
    )}
    {v.isHome && (
      <>
        <div style="position: absolute; left: 14px; bottom: calc(var(--bottom) + 102px); display: flex; flex-direction: column; gap: 12px">
          <button
            type="button"
            class="px"
            onClick={v.openMap}
            style="width: 62px; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; font-size: 18px"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" style="flex-shrink: 0">
              <path d={v.ic.map} fill="#3a3a3a" />
            </svg>
            Map
          </button>
          <button
            type="button"
            class="px"
            onClick={v.openGuide}
            style="width: 62px; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; font-size: 18px"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.ic.book} fill="#3a3a3a" />
            </svg>
            Guide
          </button>
          <button
            type="button"
            class="px"
            onClick={v.openBuild}
            style="width: 62px; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; font-size: 18px"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.ic.hammer} fill="#3a3a3a" />
            </svg>
            Build
          </button>
        </div>
        <div style="position: absolute; right: 14px; bottom: calc(var(--bottom) + 102px); display: flex; flex-direction: column; gap: 10px">
          <button
            type="button"
            class="px"
            onClick={v.zoomIn}
            aria-label="Zoom in"
            style="width: 46px; height: 46px; display: grid; place-items: center"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.ic.plus} fill="#3a3a3a" />
            </svg>
          </button>
          <button
            type="button"
            class="px"
            onClick={v.zoomOut}
            aria-label="Zoom out"
            style="width: 46px; height: 46px; display: grid; place-items: center"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.ic.minus} fill="#3a3a3a" />
            </svg>
          </button>
          <button
            type="button"
            class="px"
            onClick={v.fit}
            aria-label="Show whole island"
            style="width: 46px; height: 46px; display: grid; place-items: center"
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.ic.fit} fill="#3a3a3a" />
            </svg>
          </button>
        </div>
        <div
          class="px"
          style="position: absolute; left: 14px; right: 14px; bottom: var(--bottom); height: 82px; padding: 0 14px 0 12px; display: flex; align-items: center; gap: 12px"
        >
          <button
            type="button"
            onClick={v.openGen}
            aria-label="Open the focus timer"
            style="flex-grow: 1; height: 62px; background: transparent; display: flex; align-items: center; gap: 10px; text-align: left"
          >
            <img src={v.gemImg} alt="" style="width: 40px; height: 58px" />
            <span style="flex-grow: 1">
              <span style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
                <span>
                  <strong style="display: block; font-size: 24px; font-weight: 400; line-height: 1">{v.phaseName}</strong>
                  <span style="font-size: 17px; white-space: nowrap">{v.roundLine}</span>
                </span>
                <span style="display: flex; gap: 2px">
                  {v.clockDigits.map((d) => (
                    <>
                      <span
                        style={`width: ${d.w}; height: 32px; background: ${d.bg}; color: ${d.fg}; font-size: 30px; line-height: 31px; text-align: center`}
                      >
                        {d.c}
                      </span>
                    </>
                  ))}
                </span>
              </span>
              <span style="display: block; height: 9px; border: 2px solid #3a3a3a; margin-top: 5px">
                <span style={`display: block; height: 5px; width: ${v.timerPct}; background: #3a3a3a`}></span>
              </span>
            </span>
          </button>
          <button
            type="button"
            class="ink"
            onClick={v.toggle}
            aria-label={v.playLabel}
            style="width: 54px; height: 54px; flex-shrink: 0; display: grid; place-items: center"
          >
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 12 12" shape-rendering="crispEdges">
              <path d={v.playIcon} fill="#dcdcdc" />
            </svg>
          </button>
        </div>
      </>
    )}
  </>
);
