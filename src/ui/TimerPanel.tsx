import { Fragment } from 'preact';

export const TimerPanel = ({ v }) => (
  <>
    {/* Pomodoro */}
    {v.isGen && (
      <>
        <div style="background: #3a3a3a; color: #dcdcdc; padding: 16px 16px 18px; display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 14px; align-items: center">
          <span style="position: relative; width: 96px; height: 138px">
            <img src={v.gemImg} alt="" style="position: absolute; left: 0; top: 0; width: 96px; height: 138px; opacity: .28" />
            <img src={v.gemImg} alt="" style={`position: absolute; left: 0; top: 0; width: 96px; height: 138px; clip-path: ${v.gemClip}`} />
          </span>
          <div style="text-align: center">
            <div style="font-size: 24px; line-height: 1">{v.phaseName}</div>
            <div role="timer" style="font-size: 92px; line-height: .95">
              {v.clock}
            </div>
            <div style="display: flex; justify-content: center; align-items: center; gap: 7px; margin-top: 4px">
              {v.pips.map((p) => (
                <>
                  <span style={`width: 14px; height: 14px; border: 2px solid #dcdcdc; background: ${p.bg}`}></span>
                </>
              ))}
              <span style="margin-left: 4px">{v.roundLine}</span>
            </div>
          </div>
          <div style="grid-column: 1 / -1">
            <div style="height: 12px; border: 2px solid #dcdcdc">
              <div style={`height: 8px; width: ${v.timerPct}; background: #dcdcdc`}></div>
            </div>
            <div style="text-align: center; margin-top: 8px">{v.earnLine}</div>
          </div>
        </div>
        {v.canPlan && (
          <>
            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 16px">
              {v.plans.map((p) => (
                <>
                  <button type="button" class={p.cls} onClick={p.pick} aria-pressed={p.on} style="height: 60px">
                    <span style="display: block; font-size: 22px; line-height: 1">{p.name}</span>
                    <span style="font-size: 18px">{p.line}</span>
                  </button>
                </>
              ))}
            </div>
          </>
        )}
        <button type="button" class="ink" onClick={v.toggle} style="width: 100%; height: 60px; margin-top: 16px; font-size: 26px">
          {v.bigLabel}
        </button>
        {v.canEnd && (
          <>
            <button type="button" class="px" onClick={v.endNow} style="width: 100%; height: 50px; margin-top: 14px; font-size: 21px">
              {v.endLabel}
            </button>
          </>
        )}
      </>
    )}
    {v.isDone && (
      <>
        <div style="background: #3a3a3a; color: #dcdcdc; padding: 18px; display: flex; align-items: center; justify-content: center; gap: 16px">
          <img src={v.gemImg} alt="" style="width: 64px; height: 92px" />
          <span style="font-size: 76px; line-height: 1">{v.earned}</span>
          <span style="font-size: 26px">coins</span>
        </div>
        {v.hasExtra && (
          <>
            <div style="text-align: center; font-size: 21px; margin-top: 10px">{v.extraLine}</div>
          </>
        )}
        <div style="display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 14px; margin-top: 18px">
          <button type="button" class="px" onClick={v.openBuild} style="height: 58px; font-size: 23px">
            Build
          </button>
          <button type="button" class="ink" onClick={v.startBreak} style="height: 58px; font-size: 23px">
            {v.breakLabel}
          </button>
        </div>
      </>
    )}
  </>
);
