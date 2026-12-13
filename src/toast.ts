export const notify = (message: string) => window.dispatchEvent(new CustomEvent('kavho:toast', { detail: message }));
