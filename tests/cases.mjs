import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const routes = JSON.parse(
  fs.readFileSync(new URL("./routes.json", import.meta.url)),
);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const tests = {};
try {
  for (let [idx, k] of Object.keys(routes).entries()) {
    if (k !== "type") continue;
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const root = "http://127.0.0.1:" + (8421 + idx) + "/",
      get = (id) => p.innerText("#" + id),
      fill = (id, v) => p.fill("#" + id, String(v)),
      click = (id) => p.click("#" + id),
      wait = () => p.waitForTimeout(300);
    tests[k] = [];
    for (let [i, path] of routes[k].entries()) {
      let row = null;
      const save = (input, expected, actual) => {
        assert.equal(
          String(actual),
          String(expected),
          k + "/" + path + " " + actual + " expected " + expected,
        );
        row = [input, expected];
      };
      await p.goto(root + path + ".html");
      if (k === "text") {
        if (i === 0) {
          await fill("draft", "Tide chart\n\nLow water\nReferences\nMap");
          await p.locator("summary").first().click();
          await p.check("#refs");
          await wait();
          save(
            "Tide chart / Low water / References / Map · references excluded",
            "4",
            await get("words"),
          );
        }
        if (i === 1) {
          await fill("draft", "Gate seven");
          await fill("second", "Gate eleven");
          await wait();
          save("Gate seven → Gate eleven", "eleven", await p.innerText("ins"));
        }
        if (i === 2) {
          await fill("draft", "pen pencil");
          await fill("find", "pen");
          await fill("replace", "ink");
          await click("swap");
          save(
            "Replace pen with ink in “pen pencil”",
            "ink inkcil",
            await p.inputValue("#draft"),
          );
        }
        if (i === 3) {
          await fill("draft", "e\u0301 👋");
          await wait();
          save(
            "e + combining acute accent, space, waving hand",
            "3",
            await get("chars"),
          );
        }
        if (i === 4) {
          await fill("draft", "red red red");
          await p.selectOption("#phrase", "2");
          await wait();
          save(
            "red red red · pairs",
            "2 · 100.0%",
            await p.innerText("#keywords b"),
          );
        }
        if (i === 5) {
          await fill("draft", "One. Two words here.");
          await wait();
          save(
            "One. Two words here.",
            "3",
            await p.locator("#lengths b").last().innerText(),
          );
        }
        if (i === 6) {
          await fill("draft", "Warm sun\n\nCold sea");
          await fill("pace", 60);
          await fill("pause", 2);
          await fill("target", 4);
          await wait();
          save(
            "Four words, two paragraphs, 60 wpm, 2 s pause, 4 s limit",
            "Over time at word 3 “Cold”",
            await get("over"),
          );
        }
      }
      if (k === "qr") {
        if (i < 9) {
          const inputs = [
            ["https://example.org/guide"],
            ["café 東京"],
            ["Alex River"],
            ["Guest;Room", "example-only"],
            ["hello@example.org", "Book club"],
            ["Reading circle", "2027-02-15T16:00", "2027-02-15T17:00"],
            ["+12025550103"],
            ["+12025550103", "Open today?"],
            ["51.5", "-0.12"],
          ][i];
          assert.equal(
            Number((await p.getAttribute("#tool", "data-route")).split(":")[1]),
            i,
          );
          for (let [j, v] of inputs.entries())
            await p.locator("#inputs input,#inputs textarea").nth(j).fill(v);
          await p.waitForSelector("#png:enabled");
          const value = await p.evaluate(() => {
            let c = document.querySelector("#code");
            return jsQR(
              c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
              c.width,
              c.height,
            ).data;
          });
          const expected = [
            "https://example.org/guide",
            "café 東京",
            "FN:Alex River",
            "S:Guest\\;Room;",
            "subject=Book%20club",
            "DTEND:20270215T170000",
            "tel:+12025550103",
            "SMSTO:+12025550103:Open today?",
            "geo:51.5,-0.12",
          ][i];
          save(
            inputs.join(" · "),
            expected,
            value.includes(expected) ? expected : value.slice(0, 80),
          );
          if (i === 0) {
            let [dl] = await Promise.all([
              p.waitForEvent("download"),
              click("png"),
            ]);
            await dl.saveAs("sample-website.png");
          }
        }
        if (i === 9) {
          await fill(
            "rows",
            '"Map, A",https://example.org/a\nMap B,https://example.org/b',
          );
          await fill("copies", 3);
          await click("sheet");
          await p.waitForSelector("#zip:enabled");
          save(
            "Two CSV rows, one quoted comma, three copies",
            "6",
            await p.locator("#labels svg").count(),
          );
        }
        if (i === 10) {
          await p.setInputFiles("#photo", "sample-website.png");
          await p.waitForFunction(
            () => document.querySelector("#decoded").value.length,
          );
          save(
            "Read the PNG saved in the website test",
            "https://example.org/guide",
            await p.inputValue("#decoded"),
          );
        }
      }
      if (k === "calc") {
        if (i < 8) {
          const [a, c, v] = [
            [12.5, 64, "8"],
            [9, 24, "37.5%"],
            [120, 90, "-25%"],
            [250, 8, "270"],
            [90, 35, "58.5"],
            [132, 10, "120"],
            [63, 30, "90"],
            [30, 50, "50%"],
          ][i];
          await fill("a", a);
          await fill("b", c);
          save(a + " and " + c, v, await get("answer"));
        }
        if (i === 8) {
          await fill("a", 7);
          await fill("b", 3);
          await fill("first", 35);
          save("7 to 3, scaled to start at 35", "15", await get("answer"));
        }
        if (i === 9) {
          await fill("p1", -2);
          await fill("q1", 5);
          await fill("p2", 3);
          await fill("q2", 10);
          save("−2/5 + 3/10", "-1 / 10", await get("answer"));
        }
        if (i === 10) {
          await fill("x", 3600);
          await fill("y", 2400);
          await fill("w", 12);
          await fill("h", 8);
          save("3600 × 2400 px on 12 × 8 in", "300 ppi", await get("answer"));
        }
        if (i === 11) {
          await fill("start", 40);
          await fill("values", "10, 30, 50");
          save(
            "40 baseline, last row 50",
            "25%",
            await p.locator("#table tr:last-child td:last-child").innerText(),
          );
        }
        if (i === 12) {
          await fill("values", "2,4,6");
          save(
            "2, 4, 6 · population standard deviation",
            "1.63",
            await p.locator("#table tr:last-child td:last-child").innerText(),
          );
        }
      }
      if (k === "type") {
        if (i < 4) {
          const target = await get("target");
          await p.focus("#typed");
          await p.keyboard.type(target.slice(0, 10));
          if (i === 1) {
            await p.waitForSelector("#report:visible", { timeout: 19000 });
            save(
              "Ten correct characters in the full 15 seconds",
              "8",
              await get("speed"),
            );
          } else {
            await click("finish");
            save(
              "Ten correct keystrokes, finish early at " +
                [60, 15, 30, 180][i] +
                " s setting",
              "100.0%",
              await get("acc"),
            );
          }
        }
        if (i === 4) {
          await fill("custom", "cat dog");
          await click("use");
          await p.keyboard.type("cx");
          await p.keyboard.press("Backspace");
          await p.keyboard.type("at dog");
          save("cat dog, one corrected mistake", "87.5%", await get("acc"));
        }
        if (i === 5 || i === 6) {
          let s = (await get("target")).slice(0, 4);
          await p.focus("#typed");
          await p.keyboard.type(s);
          await click("finish");
          save(
            "First four characters of “" + s + "…”",
            "0",
            await get("errors"),
          );
        }
        if (i === 7) {
          await p.goto(root + "typing-speed-test.html");
          await p.check("#store");
          await p.focus("#typed");
          await p.keyboard.type("The");
          await click("finish");
          await p.goto(root + path + ".html");
          save(
            "One interrupted story run with saving on",
            "Early",
            await p.locator("#scores tr:last-child td:last-child").innerText(),
          );
        }
      }
      if (k === "class") {
        if (i === 0) {
          await fill("min", 0);
          await fill("sec", 1);
          await click("go");
          await p.waitForTimeout(1400);
          save("One second countdown", "00:00", await get("time"));
        }
        if (i === 1) {
          await fill("roster", "A\nB\nC\nD");
          let names = new Set();
          for (let j = 0; j < 4; j++) {
            await click("pick");
            names.add(await get("picked"));
          }
          save("Four seats, four draws, no repeats", "4", names.size);
        }
        if (i === 2) {
          await fill("size", 23);
          await click("seats");
          await fill("n", 5);
          const seats = (await get("groups")).match(/Seat \d+/g);
          assert.equal(new Set(seats).size, 23);
          save(
            "23 seats split five ways",
            "5, 5, 5, 4, 4",
            (await p.locator("#groups section").allInnerTexts())
              .map((x) => x.match(/Seat \d+/g).length)
              .join(", "),
          );
        }
        if (i === 3) {
          const a = await p.locator("#plan tr td:nth-child(2)").allInnerTexts();
          save(
            "Group 1 across four rounds",
            "Read → Build → Test → Discuss",
            a.slice(1).join(" → "),
          );
        }
        if (i === 4) {
          await fill("instructions", "Read twice");
          await click("full");
          await p.keyboard.press("Escape");
          save("Enter, project and exit", "Read twice", await get("note"));
        }
      }
      assert.ok(row);
      tests[k].push(row);
      fs.writeFileSync("checks.json", JSON.stringify(tests, null, 2));
    }
    assert.deepEqual(errors, []);
    console.log(k, tests[k].length);
    await p.close();
  }
} finally {
  await b.close();
}
