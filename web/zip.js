// A store-only ZIP writer: enough to hand every document back as plain files. Zero deps.
const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
});
const crc32 = (bytes) => {
    let c = 0xffffffff;
    for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
};
const record = (...fields) => {
    const out = new Uint8Array(fields.reduce((n, [size]) => n + size, 0));
    const view = new DataView(out.buffer);
    let at = 0;
    for (const [size, value] of fields) {
        view[size === 2 ? 'setUint16' : 'setUint32'](at, value, true);
        at += size;
    }
    return out;
};

/** @param {{name: string, text: string}[]} files  @returns {Blob} */
export function zip(files, when = new Date()) {
    const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1);
    const date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
    const encoder = new TextEncoder();
    const body = [], directory = [];
    let offset = 0;
    for (const file of files) {
        const name = encoder.encode(file.name), data = encoder.encode(file.text);
        // version, flags (UTF-8 names), method (stored), time, date, crc, sizes, name length, extra
        const common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc32(data)],
            [4, data.length], [4, data.length], [2, name.length], [2, 0]];
        const local = record([4, 0x04034b50], ...common);
        body.push(local, name, data);
        directory.push(record([4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]), name);
        offset += local.length + name.length + data.length;
    }
    const size = directory.reduce((n, part) => n + part.length, 0);
    const end = record([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]);
    return new Blob([...body, ...directory, end], { type: 'application/zip' });
}

/** One unique, portable path per document: where it was imported from, else its title. */
export function fileNames(list) {
    const used = new Set();
    return list.map(({ path, title }) => {
        const wanted = path || `${(title || 'note').replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').trim().slice(0, 80) || 'note'}.md`;
        const [, stem, ext = '.md'] = wanted.match(/^(.*?)(\.[^./]*)?$/);
        let name = stem + ext;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = `${stem} ${n}${ext}`;
        used.add(name.toLowerCase());
        return name;
    });
}

const LIMIT = 20 * 1024 * 1024;   // far beyond what browser storage holds

/**
 * Read a zip: ours (stored) or one repacked by any system (deflate).
 * @param {Blob} blob  @returns {Promise<{name: string, text: string}[]>}
 */
export async function unzip(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const u16 = (at) => view.getUint16(at, true), u32 = (at) => view.getUint32(at, true);
    let end = bytes.length - 22;
    while (end >= 0 && u32(end) !== 0x06054b50) end--;
    if (end < 0) throw new Error('This is not a zip file');
    const files = [];
    let at = u32(end + 16), total = 0;
    for (let left = u16(end + 10); left > 0; left--) {
        if (at + 46 > bytes.length || u32(at) !== 0x02014b50) throw new Error('The zip is damaged');
        const flags = u16(at + 8), method = u16(at + 10), crc = u32(at + 16), packed = u32(at + 20), size = u32(at + 24);
        const local = u32(at + 42);
        const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + u16(at + 28)));
        at += 46 + u16(at + 28) + u16(at + 30) + u16(at + 32);
        if (name.endsWith('/')) continue;
        if (flags & 1 || (method !== 0 && method !== 8)) throw new Error('Encrypted or unusual zips cannot be read');
        if ((total += size) > LIMIT) throw new Error('The zip is too large for browser storage');
        const from = local + 30 + u16(local + 26) + u16(local + 28);
        let data = bytes.subarray(from, from + packed);
        if (method === 8) {
            const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
            data = new Uint8Array(await new Response(stream).arrayBuffer());
        }
        if (data.length !== size || crc32(data) !== crc) throw new Error(`“${name}” is damaged in the zip`);
        files.push({ name, text: new TextDecoder().decode(data) });
    }
    return files;
}

/** A short fingerprint of a text, to tell whether it changed. */
export const mark = (text) => `${text.length}:${crc32(new TextEncoder().encode(text))}`;
