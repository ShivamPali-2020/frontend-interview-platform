/** Ends a request, with a message for the person who asked. */
export class Stop extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}
