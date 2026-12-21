import { Fragment } from 'preact';
import { Hud } from './Hud';
import { Placing } from './Placing';
import { TimerPanel } from './TimerPanel';
import { BuildPanel } from './BuildPanel';
import { ItemPanel } from './ItemPanel';
import { GoalsPanel } from './GoalsPanel';
import { MapPanel } from './MapPanel';
import { GuidePanel } from './GuidePanel';

export const Screen = ({ v }) => (
  <>
    <div
      style={`position: relative; width: 412px; height: ${v.vh}; transform: scale(${v.scale}); transform-origin: 0 0; overflow: hidden; background: #3a3a3a; color: #3a3a3a; font-family: 'Jersey 15', 'Courier New', monospace; font-size: 20px; line-height: 1.15; user-select: none; -webkit-user-select: none`}
    >
      <canvas
        ref={v.cv}
        onPointerDown={v.down}
        onPointerMove={v.move}
        onPointerUp={v.up}
        onClick={v.click}
        onPointerCancel={v.cancel}
        onWheel={v.wheel}
        role="img"
        aria-label="A grey pixel city on a large island, with a floating gemstone"
        style={`position: absolute; left: 0; top: 0; width: 412px; height: ${v.vh}; touch-action: none; display: block`}
      ></canvas>

      <Hud v={v} />
      <Placing v={v} />
      {v.hasPanel && (
        <>
          <button
            type="button"
            onClick={v.close}
            aria-label="Close panel"
            tabindex={-1}
            style="position: absolute; left: 0; right: 0; top: calc(var(--top) + 56px); bottom: 0; background: transparent; outline: none"
          ></button>
          <div
            class="px"
            role="dialog"
            aria-label={v.panelTitle}
            style={`position: absolute; left: 12px; right: 12px; top: ${v.sheetTop}; bottom: calc(var(--bottom) - 4px); padding: 17px 16px 18px; display: flex; flex-direction: column`}
          >
            <div style="flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px">
              <div>
                <h1 style="margin: 0; font-size: 30px; font-weight: 400; line-height: 1">{v.panelTitle}</h1>
                <div style="color: #4a4a4a">{v.panelSub}</div>
              </div>
              <button
                type="button"
                class="px"
                onClick={v.close}
                aria-label="Close"
                style="width: 46px; height: 46px; flex-shrink: 0; display: grid; place-items: center"
              >
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges">
                  <path d={v.ic.x} fill="#3a3a3a" />
                </svg>
              </button>
            </div>

            <TimerPanel v={v} />
            <BuildPanel v={v} />
            <ItemPanel v={v} />
            <GoalsPanel v={v} />
            <MapPanel v={v} />
            <GuidePanel v={v} />
          </div>
        </>
      )}
    </div>
  </>
);
