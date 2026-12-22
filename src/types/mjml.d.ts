declare module 'mjml' {
  interface MjmlOptions {
    validationLevel?: 'soft' | 'strict' | 'skip';
    minify?: boolean;
    keepComments?: boolean;
  }

  interface MjmlResult {
    html: string;
    errors: Array<{
      line: number;
      message: string;
      tagName: string;
      formattedMessage?: string;
    }>;
  }

  /** mjml v5 exposes an async `mjml2html` default export. */
  function mjml(source: string, options?: MjmlOptions): Promise<MjmlResult>;
  export default mjml;
}
