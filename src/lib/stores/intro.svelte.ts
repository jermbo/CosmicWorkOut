/**
 * Whether the intro is on the screen (US-081). The layout starts it on a fresh load;
 * the Overview star waits for it to end before its daily welcome (US-081 5a).
 * Nothing here is stored: a return from the background keeps this state as it was.
 */
class IntroStore {
	playing = $state(false);
}

export const introStore = new IntroStore();
