import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../src/data/reactions.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { REACTIONS } = await import(moduleUrl);

assert.equal(REACTIONS.length, 21, "题库应包含 21 道反应");
assert.equal(REACTIONS.filter((item) => item.kind === "置换").length, 8, "置换反应应为 8 道");
assert.equal(REACTIONS.filter((item) => item.kind === "复分解").length, 13, "复分解反应应为 13 道");
assert.equal(new Set(REACTIONS.map((item) => item.id)).size, 21, "题目 id 不得重复");

for (const reaction of REACTIONS) {
  assert.ok(reaction.title && reaction.molecular && reaction.ionic && reaction.tip, `${reaction.id} 内容不完整`);
  assert.equal(reaction.traps.length, 3, `${reaction.id} 必须有 3 个干扰项`);
  assert.equal(new Set([reaction.ionic, ...reaction.traps]).size, 4, `${reaction.id} 选项不得重复`);
  assert.ok(reaction.molecular.includes("="), `${reaction.id} 分子方程式缺少等号`);
  assert.ok(reaction.ionic.includes("="), `${reaction.id} 离子方程式缺少等号`);
}

const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
assert.match(html, /<meta name="viewport"/, "构建结果必须包含 viewport");
assert.match(html, /id="root"/, "构建结果必须包含应用挂载点");
assert.doesNotMatch(html, /user-scalable=no|maximum-scale=1/i, "不得禁用页面缩放");

console.log("通过：21 道题、84 个唯一选项、题库字段与移动端构建配置均有效。");
