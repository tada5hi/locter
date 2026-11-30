// Runs, then requires a file Node can not strip: CommonJS loads it lazily,
// so this file ran before the error (it must not run again).
const counter = globalThis as { __locterCjsEntry?: number };

counter.__locterCjsEntry = (counter.__locterCjsEntry ?? 0) + 1;

module.exports = require('./enum.cts');
