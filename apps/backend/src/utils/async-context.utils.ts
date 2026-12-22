import { AsyncLocalStorage } from 'node:async_hooks';

export type TRequestContext = {
  requestId: string;
};

const storage = new AsyncLocalStorage<TRequestContext>();

export const runWithContext = <T>(context: TRequestContext, fn: () => T): T =>
  storage.run(context, fn);

export const getRequestContext = (): TRequestContext | undefined => storage.getStore();
