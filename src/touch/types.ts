export type StickState = {
  active: boolean;
  x: number;
  y: number;
};

export type TouchButtons = {
  fire: boolean;
  use: boolean;
  map: boolean;
  pause: boolean;
  prevWeapon: boolean;
  nextWeapon: boolean;
};

export type TouchInput = {
  move: StickState;
  turn: StickState;
  buttons: TouchButtons;
};

export type KeyboardInput = {
  type: "keydown" | "keyup";
  code: string;
  key: string;
  keyCode: number;
  repeat: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
};

export type MouseMoveInput = {
  deltaX: number;
  deltaY: number;
};

export type MouseButtonInput = {
  type: "mousedown" | "mouseup";
  button: number;
};

export type MouseWheelInput = {
  deltaX: number;
  deltaY: number;
};

export function createIdleTouchInput(): TouchInput {
  return {
    move: { active: false, x: 0, y: 0 },
    turn: { active: false, x: 0, y: 0 },
    buttons: {
      fire: false,
      use: false,
      map: false,
      pause: false,
      prevWeapon: false,
      nextWeapon: false,
    },
  };
}
