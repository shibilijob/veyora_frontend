// Each streamed reveal hydrates independently. Cancel its CSS fallback on mount,
// unless the content is already visible after a slow script load.
export const revealFallback = {
  "data-reveal-pending": "",
  ref(element) {
    if (!element) return;
    const revealed = element.getAnimations?.().some(
      (animation) => animation.animationName === "reveal-unhydrated" && animation.playState === "finished",
    );
    if (!revealed) element.removeAttribute("data-reveal-pending");
  },
};
