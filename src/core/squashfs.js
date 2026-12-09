const { spawn } = require('node:child_process');
const KopytkoError = require('../errors/kopytko-error');

function toSpawnError(error, command) {
  if (error.code === 'ENOENT') return new KopytkoError(
    `"${command}" was not found. Install squashfs-tools or set "archivePath" to end with ".zip" in .kopytkorc.`
  );

  return error;
}

function unpack(archiveFile, outputDir) {
  return new Promise((resolve, reject) => {
    const command = 'unsquashfs';
    const child = spawn(command, ['-f', '-d', outputDir, archiveFile], { stdio: ['ignore', 'ignore', 'pipe'] });

    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d; });

    child.on('error', (error) => reject(toSpawnError(error, command)));
    child.on('close', (code) => {
      code === 0
        ? resolve(outputDir)
        : reject(new Error(`unsquashfs exited with ${code}: ${stderr}`));
    });
  });
}

function pack(sourceDir, outputFile) {
  const args = [sourceDir, outputFile, '-noappend', '-comp', 'zstd', '-all-root', '-no-xattrs'];

  return new Promise((resolve, reject) => {
    const command = 'mksquashfs';
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d; });

    child.on('error', (error) => reject(toSpawnError(error, command)));
    child.on('close', (code) => {
      code === 0
        ? resolve(outputFile)
        : reject(new Error(`mksquashfs exited with ${code}: ${stderr}`));
    });
  });
}

module.exports = {
    pack,
    unpack,
}