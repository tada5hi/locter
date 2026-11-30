// CommonJS TypeScript that Node can not strip (an enum).
enum Color {
    Red = 'red',
}

const counter = globalThis as { __locterCjsEnum?: number };

counter.__locterCjsEnum = (counter.__locterCjsEnum ?? 0) + 1;

module.exports = { color: Color.Red };
