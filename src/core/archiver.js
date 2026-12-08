const AdmZip = require('adm-zip');
const fs = require('fs-extra');
const path = require('path');
const squashfs = require('./squashfs');

module.exports = class Archiver {
  _format;

  constructor(format = 'zip') {
    this._format = format;
  }

  async archive(archivePath, sourceDir) {
    const archiveDir = path.dirname(archivePath);
    await fs.ensureDir(archiveDir);

    if (this._format === 'squashfs') return squashfs.pack(sourceDir, archivePath);

    const zip = new AdmZip(null, {});
    zip.addLocalFolder(sourceDir);

    return zip.writeZipPromise(archivePath, {});
  }

  async extract(archivePath, outputDir) {
    await fs.rm(outputDir, { recursive: true, force: true });

    if (this._format === 'squashfs') return squashfs.unpack(archivePath, outputDir);

    return new AdmZip(archivePath).extractAllTo(outputDir, true);
  }
}
