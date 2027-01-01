const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');

const clientDir = path.resolve(__dirname, '..');
const protoSrcDir = path.resolve(clientDir, '..', 'protobuf');
const outDir = path.join(clientDir, 'assets', 'Proto');
const tmpJs = path.join(os.tmpdir(), 'simplegoactor_clientProtoTmp.js');
const mjsPath = path.join(outDir, 'clientProtoRaw.mjs');
const dmtsPath = path.join(outDir, 'clientProtoRaw.d.mts');

const protoFiles = [
    'msgId.proto',
    'error.proto',
    'common.proto',
    'login.proto',
    'hero.proto',
    'item.proto',
    'auction.proto',
    'social.proto',
    'room_match.proto',
    'battle.proto',
    'activity.proto',
].map((f) => `"${path.join(protoSrcDir, 'client', f)}"`);

execSync(
    `npx pbjs -t static-module -w es6 --keep-case -p "${protoSrcDir}" -o "${tmpJs}" ${protoFiles.join(' ')}`,
    { cwd: clientDir, stdio: 'inherit' }
);

execSync(`npx pbts -o "${dmtsPath}" "${tmpJs}"`, { cwd: clientDir, stdio: 'inherit' });

let mjs = fs.readFileSync(tmpJs, 'utf8');
mjs = mjs.replace(
    'import * as $protobuf from "protobufjs/minimal";',
    'import $protobuf from "protobufjs/minimal.js";'
);
fs.writeFileSync(mjsPath, mjs, 'utf8');
if (fs.existsSync(tmpJs)) fs.unlinkSync(tmpJs);

let dmts = fs.readFileSync(dmtsPath, 'utf8');
dmts = dmts.replace(
    'import Long = require("long");',
    'import type Long from "long";'
);
fs.writeFileSync(dmtsPath, dmts, 'utf8');

console.log('[post-proto] Generated clientProtoRaw.mjs + clientProtoRaw.d.mts for Cocos 3.8.8 ESM');
