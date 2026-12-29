interface RequireContext {
  (id: string): unknown;
  keys(): string[];
}
interface NodeRequire {
  context(directory: string, deep?: boolean, filter?: RegExp): RequireContext;
}
declare const require: NodeRequire;
