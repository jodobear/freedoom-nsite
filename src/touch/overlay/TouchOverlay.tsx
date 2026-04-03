import {
  useEffect,
  useEffectEvent,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import nipplejs from "nipplejs";
import { createIdleTouchInput, type TouchButtons, type TouchInput } from "../types";

type TouchOverlayProps = {
  visible: boolean;
  onInput: (input: TouchInput) => void;
  onPause: () => void;
  onExit: () => void;
};

function clampStick(value: number) {
  if (value > 1) {
    return 1;
  }

  if (value < -1) {
    return -1;
  }

  return value;
}

export function TouchOverlay({ visible, onInput, onPause, onExit }: TouchOverlayProps) {
  const leftZoneRef = useRef<HTMLDivElement>(null);
  const rightZoneRef = useRef<HTMLDivElement>(null);
  const latestInputRef = useRef(createIdleTouchInput());
  const emitInput = useEffectEvent((input: TouchInput) => {
    onInput(input);
  });

  useEffect(() => {
    if (!visible || !leftZoneRef.current || !rightZoneRef.current) {
      return;
    }

    const leftManager = nipplejs.create({
      zone: leftZoneRef.current,
      mode: "static",
      color: "#ef9b2d",
      position: { left: "50%", top: "50%" },
      size: 132,
    });
    const rightManager = nipplejs.create({
      zone: rightZoneRef.current,
      mode: "static",
      color: "#ef9b2d",
      position: { left: "50%", top: "50%" },
      size: 132,
    });

    const emit = () => {
      emitInput({ ...latestInputRef.current });
    };

    const updateStick = (side: "move" | "turn", active: boolean, x = 0, y = 0) => {
      latestInputRef.current = {
        ...latestInputRef.current,
        [side]: {
          active,
          x: clampStick(x),
          y: clampStick(y),
        },
      };
      emit();
    };

    const attachStick = (
      manager: ReturnType<typeof nipplejs.create>,
      side: "move" | "turn",
    ) => {
      (manager as any).on("move", (_event: unknown, data: any) => {
        if (!data.vector) {
          return;
        }

        updateStick(side, true, data.vector.x, data.vector.y);
      });

      (manager as any).on("end", () => {
        updateStick(side, false, 0, 0);
      });
    };

    attachStick(leftManager, "move");
    attachStick(rightManager, "turn");

    return () => {
      leftManager.destroy();
      rightManager.destroy();
      latestInputRef.current = createIdleTouchInput();
      emit();
    };
  }, [emitInput, visible]);

  const setButton = (button: keyof TouchButtons, pressed: boolean) => {
    latestInputRef.current = {
      ...latestInputRef.current,
      buttons: {
        ...latestInputRef.current.buttons,
        [button]: pressed,
      },
    };
    emitInput({ ...latestInputRef.current });
  };

  const bindButton = (button: keyof TouchButtons) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setButton(button, true);
    },
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      setButton(button, false);
    },
    onPointerCancel: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      setButton(button, false);
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      setButton(button, false);
    },
    onContextMenu: (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    },
  });

  if (!visible) {
    return null;
  }

  return (
    <div className="touch-overlay">
      <div className="touch-stick touch-stick-left" data-testid="move-stick" ref={leftZoneRef}>
        <span>MOVE</span>
      </div>
      <button
        type="button"
        className="touch-action action-use"
        data-testid="use-button"
        {...bindButton("use")}
      >
        USE
      </button>
      <button
        type="button"
        className="touch-action action-map"
        data-testid="map-button"
        {...bindButton("map")}
      >
        MAP
      </button>
      <div className="touch-stick touch-stick-right" data-testid="turn-stick" ref={rightZoneRef}>
        <span>TURN</span>
      </div>
      <button
        type="button"
        className="touch-action action-fire"
        data-testid="fire-button"
        {...bindButton("fire")}
      >
        FIRE
      </button>
      <button
        type="button"
        className="touch-action action-prev-weapon"
        data-testid="prev-weapon-button"
        {...bindButton("prevWeapon")}
      >
        PREV
      </button>
      <button
        type="button"
        className="touch-action action-next-weapon"
        data-testid="next-weapon-button"
        {...bindButton("nextWeapon")}
      >
        NEXT
      </button>
      <button
        type="button"
        className="touch-action action-exit"
        data-testid="exit-button"
        onPointerDown={(event) => {
          event.preventDefault();
          onExit();
        }}
        onContextMenu={(event) => {
          event.preventDefault();
        }}
      >
        EXIT
      </button>
      <button
        type="button"
        className="touch-action action-pause"
        data-testid="pause-button"
        onPointerDown={(event) => {
          event.preventDefault();
          onPause();
        }}
        onContextMenu={(event) => {
          event.preventDefault();
        }}
      >
        PAUSE
      </button>
    </div>
  );
}
