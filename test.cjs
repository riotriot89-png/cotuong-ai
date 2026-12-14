let fs = require("fs"),
  assert = require("assert"),
  html = fs.readFileSync("public/index.html", "utf8"),
  ctx = new Proxy({}, { get: () => () => {} }),
  stub = () => ({
    classList: { add() {}, remove() {} },
    append() {},
    showModal() {},
    close() {},
    getContext() {
      return ctx;
    },
    firstChild: {},
  });
for (let [, id] of html.matchAll(/id="?(\w+)/g)) global[id] = stub();
global.Image = class {
  naturalWidth = 1254;
};
global.innerWidth = 1280;
global.innerHeight = 720;
global.claim = stub();
global.document = { createElement: stub, querySelector: stub };
global.localStorage = {};
global.requestAnimationFrame = global.setInterval = () => {};
eval(
  fs.readFileSync("public/game.js", "utf8") +
    `
hit(0);frame(performance.now()+400);assert.equal(s.life,1090);begin(false);assert(!storm)
s.start-=30000000;reward();claim.onclick();assert.equal(s.xp,28800);upgrade();begin(false)
for(let i=0;i<3;i++)frame(storm.time+3010)
assert.equal(s.lv,1);assert(!storm);begin(true)
for(let i=0;i<3;i++)frame(storm.time+3010)
assert.equal(s.lv,2);assert.equal(s.xp,28740);s.xp=120;begin(false)
for(let i=0;i<3;i++){storm.time=performance.now()-1700;if(i<2)guard();frame(storm.time+3050)}
assert.equal(s.lv,3);console.log('pass');clearTimeout(timer)`,
);
