// Which pointer gesture opens DrawIt's menu. A Ctrl-click keeps adding to the selection.

export function opensAppMenu(event: { button: number; ctrlKey: boolean }): boolean {
  return event.button === 2 || !event.ctrlKey;
}
