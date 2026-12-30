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
