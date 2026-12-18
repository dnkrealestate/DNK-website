// Helper function to delay opening a same-tab URL until a gtag event is sent
// (with a 2000ms timeout safeguard). When `url` is omitted (e.g. `tel:` or
// `target="_blank"` links), fires the event immediately without interrupting navigation.
export function gtagSendEvent(url, eventName = "page_view", params = {}) {
  if (typeof window === "undefined") return false;

  if (typeof window.gtagSendEvent === "function") {
    return window.gtagSendEvent(url, eventName, params);
  }

  let handled = false;
  const callback = function () {
    if (handled) return;
    handled = true;
    if (typeof url === "string") {
      window.location = url;
    }
  };

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  window.gtag("event", eventName, {
    send_to: "AW-16927541094",
    event_callback: callback,
    event_timeout: 2000,
    ...params,
  });

  return false;
}
