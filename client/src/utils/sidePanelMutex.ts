type Closer = () => void;

let closeSearchPanel: Closer | null = null;
let closeNotificationsPanel: Closer | null = null;

export function registerSearchCloser(fn: Closer) {
  closeSearchPanel = fn;
  return () => {
    if (closeSearchPanel === fn) closeSearchPanel = null;
  };
}

export function registerNotificationsCloser(fn: Closer) {
  closeNotificationsPanel = fn;
  return () => {
    if (closeNotificationsPanel === fn) closeNotificationsPanel = null;
  };
}

export function closeOtherSearchPanel() {
  closeNotificationsPanel?.();
}

export function closeOtherNotificationsPanel() {
  closeSearchPanel?.();
}

export function closeAllSidePanels() {
  closeSearchPanel?.();
  closeNotificationsPanel?.();
}
