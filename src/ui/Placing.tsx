import { Fragment } from 'preact';

export const Placing = ({ v }) => (
  <>
    {/* Placing or moving */}
    {v.isPlacing && (
      <>
        <div class="px" style="position: absolute; left: 14px; right: 14px; bottom: var(--bottom); padding: 16px">
          <div style="font-size: 26px">{v.placeTitle}</div>
          <div role="status" style="margin: 2px 0 14px">
            {v.placeHint}
          </div>
          <div style="display: grid; grid-template-columns: 116px minmax(0, 1fr); gap: 14px">
            <button type="button" class="px" onClick={v.cancelPlace} style="height: 54px; font-size: 22px">
              {v.leaveLabel}
            </button>
            <button
              type="button"
              class={v.placeCls}
              onClick={v.confirmPlace}
              aria-disabled={v.placeBad}
              style="height: 54px; font-size: 22px"
            >
              {v.placeCta}
            </button>
          </div>
        </div>
      </>
    )}
  </>
);
