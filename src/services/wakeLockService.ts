// Screen Wake Lock Service (Supports iPadOS 16.4+, Android Chrome, Mac & PC)

class WakeLockService {
  private wakeLockSentinel: any = null;
  private isRequested: boolean = false;

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  }

  public async enable(): Promise<boolean> {
    this.isRequested = true;
    if (!this.isSupported()) {
      console.warn('Screen Wake Lock API not supported in this browser');
      return false;
    }

    try {
      this.wakeLockSentinel = await (navigator as any).wakeLock.request('screen');
      this.wakeLockSentinel.addEventListener('release', () => {
        // If it was released due to tab switch or minimize, re-acquire when user returns
        this.wakeLockSentinel = null;
      });
      return true;
    } catch (err) {
      console.warn('Wake Lock request failed:', err);
      return false;
    }
  }

  public async disable(): Promise<void> {
    this.isRequested = false;
    if (this.wakeLockSentinel) {
      try {
        await this.wakeLockSentinel.release();
      } catch (err) {
        console.warn('Error releasing wake lock:', err);
      }
      this.wakeLockSentinel = null;
    }
  }

  public isActive(): boolean {
    return this.wakeLockSentinel !== null && !this.wakeLockSentinel.released;
  }

  // Handle visibility change (re-acquire wake lock when switching back to tab)
  public handleVisibilityChange(): void {
    if (this.isRequested && document.visibilityState === 'visible' && !this.isActive()) {
      this.enable();
    }
  }
}

export const wakeLockService = new WakeLockService();
