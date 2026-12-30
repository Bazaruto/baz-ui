const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  url: 'http://localhost',
  pretendToBeVisual: true,
});

global.window = dom.window;
global.document = dom.window.document;
// The minified plugin's destroy() reads a global `blur`, which browsers provide as window.blur.
global.blur = dom.window.blur;
global.IS_REACT_ACT_ENVIRONMENT = true;
