// Convert ArrayBuffer (or Uint8Array) to base64
export const arrayBufferToBase64 = (buffer: ArrayBuffer | Uint8Array) => {
	const bytes = new Uint8Array(buffer as ArrayBuffer);
	let binary = '';
	for (let i = 0; i < bytes.byteLength; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	const base64 = globalThis.btoa(binary);
	const dataUrl = `data:image/png;base64,${base64}`;

	return dataUrl;
};
