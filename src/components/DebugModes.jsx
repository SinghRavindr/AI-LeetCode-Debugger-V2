
import { LoaderCircle } from "lucide-react";

import { DEBUG_MODES } from "../constants/debugModes.js";

function DebugModes({
  selectedMode,
  onModeAction,
  disabled,
  sending
}) {

  return (
    <div className="mt-3">

      <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
        Quick Actions
      </h3>

      <div className="grid grid-cols-2 gap-2">

        {DEBUG_MODES.map(mode => {

          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          const isProcessing = sending && isSelected;

          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeAction(mode.id)}
              disabled={disabled || sending}
              aria-busy={isProcessing}
              className={`
                min-w-0 cursor-pointer rounded-lg
                border p-3 text-left transition-colors
                disabled:cursor-not-allowed
                disabled:opacity-60

                ${isSelected
                  ? "border-indigo-400 bg-indigo-500/20"
                  : "border-slate-700 bg-slate-800 hover:border-indigo-400"}
              `}
            >

              <div className="flex items-center gap-2">

                {isProcessing ? (

                  <LoaderCircle
                    size={17}
                    className="shrink-0 animate-spin text-indigo-400"
                  />

                ) : (

                  <Icon
                    size={17}
                    className={`shrink-0 ${
                      isSelected
                        ? "text-indigo-400"
                        : "text-slate-400"
                    }`}
                  />

                )}

                <span className="text-xs font-medium text-white">
                  {mode.label}
                </span>

              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                {isProcessing
                  ? "Processing..."
                  : mode.description}
              </p>

            </button>
          );
        })}

      </div>

    </div>
  );
}

export default DebugModes;
