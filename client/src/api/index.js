// Single entry point for data access. Pages import from here only, so switching
// from the mock to the real Express API means replacing this re-export.
export * from './mock';
