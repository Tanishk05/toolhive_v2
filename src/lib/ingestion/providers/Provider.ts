export interface IDataProvider {
  /**
   * Fetches raw data from the source and returns it as an array of unknown objects.
   */
  fetch(): Promise<any[]>;
}
