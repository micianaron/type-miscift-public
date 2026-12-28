import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const files = JSON.parse(
  fs.readFileSync(new URL("./routes.json", import.meta.url)),
);
const tasks = Object.keys(files),
  only = "type";
try {
  for (const k of only ? [only] : tasks) {
    const p = await b.newPage({ reducedMotion: "reduce" });
    const root = "http://127.0.0.1:" + (8421 + tasks.indexOf(k)) + "/";
    const go = (i) => p.goto(root + files[k][i] + ".html"),
      get = (id) => p.innerText("#" + id),
      click = (id) => p.click("#" + id),
      fill = (id, v) => p.fill("#" + id, v),
      wait = () => p.waitForTimeout(380);
    p.setDefaultTimeout(4500);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await go(0);
    if (k === "text") {
      await fill("draft", "Two words 👋");
      await wait();
      assert.equal(await get("chars"), "11");
      await p.check("#keep");
      await go(1);
      assert.equal(await p.inputValue("#draft"), "Two words 👋");
      await fill("second", "Three words 👋");
      await wait();
      assert.equal(await p.innerText("ins"), "Three");
      await go(6);
      await fill("target", "1");
      await fill("pace", "60");
      await wait();
      assert.match(await get("over"), /word 2/);
      await p.uncheck("#keep");
    }
    if (k === "qr") {
      await p.waitForSelector("#png:enabled");
      const [dl] = await Promise.all([
        p.waitForEvent("download"),
        click("png"),
      ]);
      const data = fs.readFileSync(await dl.path());
      await go(10);
      await p.setInputFiles("#photo", {
        buffer: data,
        name: "example.png",
        mimeType: "image/png",
      });
      await p.waitForFunction(
        () => document.querySelector("#decoded").value.length > 0,
      );
      assert.equal(await p.inputValue("#decoded"), "https://miscift.com/");
      await go(9);
      await fill("rows", '"Shelf, one",https://example.com');
      await click("sheet");
      await p.waitForSelector("#zip:enabled");
      assert.equal(await get("labels"), "Shelf, one");
      for (let i = 1; i < 9; i++) {
        await go(i);
        assert.equal(
          Number((await p.getAttribute("#tool", "data-route")).split(":")[1]),
          i,
        );
      }
    }
    if (k === "calc") {
      assert.equal(await get("answer"), "36");
      await go(6);
      await fill("a", "48");
      await fill("b", "20");
      assert.equal(await get("answer"), "60");
      await fill("b", "100");
      assert.equal(await get("answer"), "—");
      await go(9);
      assert.equal(await get("answer"), "11 / 12");
      await go(10);
      assert.equal(await get("answer"), "200 ppi");
      await go(12);
      await fill("values", "2,3,4,31");
      assert.equal(await get("answer"), "10");
    }
    if (k === "type") {
      await go(4);
      await fill("custom", "cat dog");
      await click("use");
      await p.keyboard.type("cx");
      await p.keyboard.press("Backspace");
      await p.keyboard.type("at dog");
      assert.equal(await get("acc"), "87.5%");
      await click("review");
      assert.equal(await get("target"), "cat");
      await go(1);
      assert.equal(await p.inputValue("#duration"), "15");
    }
    if (k === "class") {
      await fill("min", "0");
      await fill("sec", "1");
      await click("go");
      await p.waitForTimeout(1400);
      assert.equal(await get("time"), "00:00");
      await go(1);
      await fill("roster", "A\nB\nC\nD\nE");
      let picks = new Set();
      for (let j = 0; j < 5; j++) {
        await click("pick");
        picks.add(await get("picked"));
      }
      assert.equal(picks.size, 5);
      await go(3);
      assert.equal(await p.locator("#plan tr").count(), 5);
      await click("full");
      await p.keyboard.press("Escape");
      await click("clear");
      assert.equal(await get("groups"), "");
    }
    assert.deepEqual(errors, []);
    console.log(k, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
