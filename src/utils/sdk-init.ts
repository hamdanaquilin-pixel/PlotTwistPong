export async function initializeSDKs() {
  if (typeof window !== 'undefined' && window.CrazyGames?.SDK && !(window as any).CrazyGamesSDKInitialized) {
    try {
      await window.CrazyGames.SDK.init();
      (window as any).CrazyGamesSDKInitialized = true;
      console.log('CrazyGames SDK initialized');
    } catch (e) {
      console.error('Failed to initialize CrazyGames SDK', e);
    }
  }
}
