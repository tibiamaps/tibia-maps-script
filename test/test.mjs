import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { dirname } from 'node:path';
import { chdir } from 'node:process';
import { fileURLToPath } from 'node:url';
import { arrayToMinimapMarkerBuffer } from '../src/array-to-minimap-marker.mjs';
import { parseMarkerData } from '../src/from-minimap.mjs';
import { iconsById, iconsByName } from '../src/icons.mjs';
import {
	serializeMarker,
	serializeMarkers,
} from '../src/serialize-markers.mjs';
import { sortMarkersInFile } from '../src/sort-markers.mjs';
import { compareDir, compareMarkerFiles, readFile } from './util.mjs';

chdir(dirname(fileURLToPath(import.meta.url)));

// Check if `serializeMarker` correctly formats a single marker object.
const singleMarker = {
	x: 32070,
	y: 31165,
	z: 0,
	icon: 'down',
	description: '',
};
const serializedSingle = serializeMarker(singleMarker);
const expectedSingle =
	'{ "x": 32070, "y": 31165, "z": 0, "icon": "down", "description": "" }';
if (serializedSingle !== expectedSingle) {
	console.error(
		'Error: `serializeMarker` output does not match expected format!',
	);
	process.exitCode = 1;
}

// Check if `serializeMarkers` correctly formats marker objects.
const sampleMarkers = [
	{ x: 32070, y: 31165, z: 0, icon: 'down', description: '' },
	{ x: 32087, y: 31185, z: 0, icon: 'red right', description: 'Levitate spot' },
];
const serializedSample = serializeMarkers(sampleMarkers);
const expectedSample =
	'[\n\t{ "x": 32070, "y": 31165, "z": 0, "icon": "down", "description": "" },\n\t{ "x": 32087, "y": 31185, "z": 0, "icon": "red right", "description": "Levitate spot" }\n]\n';
if (serializedSample !== expectedSample) {
	console.error(
		'Error: `serializeMarkers` output does not match expected format!',
	);
	process.exitCode = 1;
}

const runCli = (args) => {
	execSync(`node ../bin/cli.mjs ${args}`);
};

runCli('--from-minimap=minimap --output-dir=data');

// Check if the generated `markers.json` matches the expected format.
const actualMarkersContent = readFile('data/markers.json').toString('utf8');
const expectedMarkersContent =
	'[\n\t{ "x": 32064, "y": 31883, "z": 5, "icon": "star", "description": "Foo’s ïñtërnâtiônàlizætiøn workshop" },\n\t{ "x": 32021, "y": 31294, "z": 8, "icon": "flag", "description": "Buddel" },\n\t{ "x": 32098, "y": 31371, "z": 8, "icon": "red down", "description": "Stone Golems" }\n]\n';
if (actualMarkersContent !== expectedMarkersContent) {
	console.error(
		'Error: `data/markers.json` content does not match expected format!',
	);
	process.exitCode = 1;
}

// Check if the generated map files based on the generated PNG and JSON data
// match the original map files, and call out any differences.
runCli('--from-data=data --output-dir=minimap-new');
compareDir('minimap');

// Check if `--overlay-grid` works correctly.
runCli('--from-data=data --output-dir=minimap-grid-new --overlay-grid');
compareDir('minimap-grid');

// Check if `--extra` works correctly.
runCli('--from-data=data --output-dir=minimap-extra-new --extra=achievements');
compareDir('minimap-extra');

// Check if `--no-markers` skips importing the marker data.
runCli('--from-minimap=minimap --output-dir=data-without-markers --no-markers');
const markers = JSON.parse(readFile('data-without-markers/markers.json'));
if (markers.length > 0) {
	console.error(
		'Error: `--no-markers` extracted marker data anyway! (data-without-markers/markers.json)',
	);
	process.exitCode = 1;
}
const emptyMarkersContent = readFile(
	'data-without-markers/markers.json',
).toString('utf8');
if (emptyMarkersContent !== '[]\n') {
	console.error(
		'Error: `data-without-markers/markers.json` content does not match expected format!',
	);
	process.exitCode = 1;
}

// Check if `--union` works correctly.
await fs.copyFile(
	'data-union-base/markers.json',
	'data-union-new/markers.json',
);
runCli(
	'--union --markers-only --from-minimap=minimap --output-dir=data-union-new',
);
compareMarkerFiles('data-union');
const actualUnionMarkersContent = readFile(
	'data-union-new/markers.json',
).toString('utf8');
const expectedUnionMarkersContent = readFile(
	'data-union/markers.json',
).toString('utf8');
if (actualUnionMarkersContent !== expectedUnionMarkersContent) {
	console.error(
		'Error: `data-union-new/markers.json` content does not match `data-union/markers.json`!',
	);
	process.exitCode = 1;
}

// Check if `sortMarkersInFile` correctly sorts, dedupes, and formats marker files.
const unsortedMarkers = [
	{ description: 'Stone Golems', icon: 'red down', x: 32098, y: 31371, z: 8 },
	{ description: 'Buddel', icon: 'flag', x: 32021, y: 31294, z: 8 },
	{
		description: 'Foo’s ïñtërnâtiônàlizætiøn workshop',
		icon: 'star',
		x: 32064,
		y: 31883,
		z: 5,
	},
	{ description: 'Buddel', icon: 'flag', x: 32021, y: 31294, z: 8 },
];
await fs.writeFile(
	'data/markers-sort-test.json',
	JSON.stringify(unsortedMarkers),
);
await sortMarkersInFile('data/markers-sort-test.json');
const actualDirectSortedContent = (
	await fs.readFile('data/markers-sort-test.json')
).toString('utf8');
if (actualDirectSortedContent !== expectedMarkersContent) {
	console.error(
		'Error: `sortMarkersInFile` output does not match expected format!',
	);
	process.exitCode = 1;
}
await fs.unlink('data/markers-sort-test.json');

// Check if `--sort-markers` CLI flag works correctly.
await fs.writeFile(
	'data/markers-sort-test.json',
	JSON.stringify(unsortedMarkers),
);
runCli('--sort-markers=data/markers-sort-test.json');
const actualCliSortedContent = (
	await fs.readFile('data/markers-sort-test.json')
).toString('utf8');
if (actualCliSortedContent !== expectedMarkersContent) {
	console.error(
		'Error: `tibia-maps --sort-markers` output does not match expected format!',
	);
	process.exitCode = 1;
}
await fs.unlink('data/markers-sort-test.json');

// Check if `--sort-markers` CLI flag works with a directory path.
await fs.mkdir('data-sort-dir-test', { recursive: true });
await fs.writeFile(
	'data-sort-dir-test/markers.json',
	JSON.stringify(unsortedMarkers),
);
runCli('--sort-markers=data-sort-dir-test');
const actualDirSortedContent = (
	await fs.readFile('data-sort-dir-test/markers.json')
).toString('utf8');
if (actualDirSortedContent !== expectedMarkersContent) {
	console.error(
		'Error: `tibia-maps --sort-markers` with directory argument output does not match expected format!',
	);
	process.exitCode = 1;
}
await fs.unlink('data-sort-dir-test/markers.json');
await fs.rmdir('data-sort-dir-test');

// Check if all marker icon IDs and names round-trip cleanly between JSON and binary.
const expectedIcons = [
	[0x00, 'checkmark'],
	[0x01, '?'],
	[0x02, '!'],
	[0x03, 'star'],
	[0x04, 'crossmark'],
	[0x05, 'cross'],
	[0x06, 'mouth'],
	[0x07, 'spear'],
	[0x08, 'sword'],
	[0x09, 'flag'],
	[0x0a, 'lock'],
	[0x0b, 'bag'],
	[0x0c, 'skull'],
	[0x0d, '$'],
	[0x0e, 'red up'],
	[0x0f, 'red down'],
	[0x10, 'red right'],
	[0x11, 'red left'],
	[0x12, 'up'],
	[0x13, 'down'],
	[0x14, '0'],
	[0x15, '1'],
	[0x16, '2'],
	[0x17, '3'],
	[0x18, '4'],
	[0x19, '5'],
	[0x1a, '6'],
	[0x1b, '7'],
	[0x1c, '8'],
	[0x1d, '9'],
	[0x1e, 'eye'],
	[0x1f, 'chest'],
	[0x20, 'key'],
	[0x21, 'potion'],
	[0x22, 'scroll'],
	[0x23, 'book'],
	[0x24, 'bone'],
	[0x25, 'mushroom'],
	[0x26, 'leaf'],
	[0x27, 'campfire'],
];
assert.equal(iconsById.size, expectedIcons.length);
assert.equal(iconsByName.size, expectedIcons.length);
for (const [id, name] of expectedIcons) {
	assert.equal(iconsById.get(id), name);
	assert.equal(iconsByName.get(name), id);
	const singleIconBuffer = arrayToMinimapMarkerBuffer([
		{ x: 32000, y: 31000, z: 7, icon: name, description: '' },
	]);
	assert.equal(singleIconBuffer[15], id);
}

const allIconMarkers = expectedIcons.map(([id, name]) => ({
	x: 32000 + id,
	y: 31000 + id,
	z: 7,
	icon: name,
	description: `Icon ${name}`,
}));
const allIconsBuffer = arrayToMinimapMarkerBuffer(allIconMarkers);
const roundTrippedMarkers = parseMarkerData(allIconsBuffer);
assert.deepEqual(roundTrippedMarkers, allIconMarkers);

// Check that unknown marker icon names and IDs throw descriptive errors.
assert.throws(
	() =>
		arrayToMinimapMarkerBuffer([
			{ x: 32000, y: 31000, z: 7, icon: 'nonexistent', description: '' },
		]),
	/Unknown marker icon: "nonexistent"\./,
);
const invalidIconBuffer = arrayToMinimapMarkerBuffer([
	{ x: 32000, y: 31000, z: 7, icon: 'campfire', description: '' },
]);
invalidIconBuffer.writeUInt8(0x28, 15);
assert.throws(
	() => parseMarkerData(invalidIconBuffer),
	/Unknown marker icon ID: 0x28\./,
);
