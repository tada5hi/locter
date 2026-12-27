/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import {
    locate,
    locateMany,
    locateManySync,
    locateSync,
    locateUp,
    locateUpSync,
} from '../../src';
import type { LocatorInfo } from '../../src';
import { expectParity } from '../helpers/parity';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'locter-order-'));

const FILES = [
    'one.txt',
    'B/one.txt',
    'a/one.txt',
    'a/deep/one.txt',
    'a-b/one.txt',
    'c/one.txt',
];

function toRelative(items: LocatorInfo[]) : string[] {
    return items.map((item) => path.relative(root, item.path).split(path.sep).join('/'));
}

beforeAll(() => {
    for (const file of FILES) {
        const target = path.join(root, file);

        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, '');
    }
});

afterAll(() => {
    fs.rmSync(root, { recursive: true, force: true });
});

// fast-glob does not sort the alternatives of a brace pattern, so these
// patterns give an unsorted list without depending on timing.
describe('order of matches', () => {
    it('should sort matches of the same depth by code unit', async () => {
        const items = await expectParity(
            () => locateMany('{c,a,a-b,B}/one.txt', { cwd: root }),
            () => locateManySync('{c,a,a-b,B}/one.txt', { cwd: root }),
        );

        expect(toRelative(items)).toEqual([
            'B/one.txt',
            'a-b/one.txt',
            'a/one.txt',
            'c/one.txt',
        ]);
    });

    it('should sort matches closer to the working directory first', async () => {
        const items = await expectParity(
            () => locateMany('{a/deep/one.txt,c/one.txt,one.txt}', { cwd: root }),
            () => locateManySync('{a/deep/one.txt,c/one.txt,one.txt}', { cwd: root }),
        );

        expect(toRelative(items)).toEqual([
            'one.txt',
            'c/one.txt',
            'a/deep/one.txt',
        ]);
    });

    it('should locate the first match of the sorted list', async () => {
        const pattern = '{c/one.txt,a/one.txt}';

        const single = await expectParity(
            () => locate(pattern, { cwd: root }),
            () => locateSync(pattern, { cwd: root }),
        );
        const up = await expectParity(
            () => locateUp(pattern, { cwd: root, stopAt: root }),
            () => locateUpSync(pattern, { cwd: root, stopAt: root }),
        );

        expect(toRelative([single!, up!])).toEqual(['a/one.txt', 'a/one.txt']);
    });

    it('should keep the order of patterns and working directories', async () => {
        const byPattern = await expectParity(
            () => locateMany(['c/one.txt', 'one.txt'], { cwd: root }),
            () => locateManySync(['c/one.txt', 'one.txt'], { cwd: root }),
        );
        const cwd = [path.join(root, 'c'), path.join(root, 'a')];
        const byDirectory = await expectParity(
            () => locateMany('one.txt', { cwd }),
            () => locateManySync('one.txt', { cwd }),
        );

        expect(toRelative(byPattern)).toEqual(['c/one.txt', 'one.txt']);
        expect(toRelative(byDirectory)).toEqual(['c/one.txt', 'a/one.txt']);
    });
});
