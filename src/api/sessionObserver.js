// The provider can mount before the first route that needs Axios. Keep
// identity tracking independent of when the HTTP library is downloaded.
let observed;

export function observeSession(auth) {
  observed = auth;
  return () => {
    if (observed === auth) observed = undefined;
  };
}

export function sessionState() {
  return observed?.getState();
}
