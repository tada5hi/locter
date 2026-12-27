/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fg from 'fast-glob';
import type { TwinBody } from 'twinop';
import { op } from 'twinop';
import type { LocatorInfo, LocatorOptionsInput } from './types';
import { buildLocatorOptions, buildLocatorPatterns, pathToLocatorInfo } from './utils';

type GlobJob = {
    pattern: string,
    options: fg.Options,
};

function buildGlobJobs(
    pattern: string | string[],
    options?: LocatorOptionsInput,
) : GlobJob[] {
    const patterns = buildLocatorPatterns(pattern);
    const opts = buildLocatorOptions(options);

    const jobs : GlobJob[] = [];

    for (const p of patterns) {
        for (const cwd of opts.cwd) {
            jobs.push({
                pattern: p,
                options: {
                    absolute: true,
                    cwd,
                    ignore: opts.ignore,
                    onlyFiles: opts.onlyFiles,
                    onlyDirectories: opts.onlyDirectories,
                    dot: opts.dot,
                },
            });
        }
    }

    return jobs;
}

/**
 * fast-glob returns its matches in arbitrary order. Sort them: fewer path
 * segments first (closer to the working directory), then by code unit, so
 * the order depends neither on timing nor on the locale.
 */
function sortMatches(files: string[]) : string[] {
    return files
        .map((file) => ({ file, depth: file.split('/').length }))
        .sort((a, b) => {
            if (a.depth !== b.depth) {
                return a.depth - b.depth;
            }

            return a.file < b.file ? -1 : 1;
        })
        .map((item) => item.file);
}

function* glob(job: GlobJob) : Generator<any, string[], any> {
    const files = yield* op(
        () => fg(job.pattern, job.options),
        () => fg.sync(job.pattern, job.options),
    );

    return sortMatches(files);
}

export function* locateBody(
    pattern: string | string[],
    options?: LocatorOptionsInput,
) : TwinBody<LocatorInfo | undefined> {
    for (const job of buildGlobJobs(pattern, options)) {
        const files = yield* glob(job);

        const element = files.shift();

        if (element) {
            return pathToLocatorInfo(element, true);
        }
    }

    return undefined;
}

export function* locateManyBody(
    pattern: string | string[],
    options?: LocatorOptionsInput,
) : TwinBody<LocatorInfo[]> {
    const items : LocatorInfo[] = [];

    for (const job of buildGlobJobs(pattern, options)) {
        const files = yield* glob(job);

        for (const file of files) {
            items.push(pathToLocatorInfo(file, true));
        }
    }

    return items;
}
