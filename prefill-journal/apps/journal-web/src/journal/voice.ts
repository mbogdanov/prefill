/** Decides whether a MediaRecorder stop should attach the recording or drop it. */
export class RecordingGuard {
  private discard = false;

  /** A new recording starts; an eventual stop attaches it unless cancelled. */
  begin(): void {
    this.discard = false;
  }

  /** Stop & attach: the pending stop attaches the file. */
  attach(): void {
    this.discard = false;
  }

  /** Closing the dialog or Cancel: the pending stop drops the recording. */
  cancel(): void {
    this.discard = true;
  }

  shouldAttach(): boolean {
    return !this.discard;
  }
}
