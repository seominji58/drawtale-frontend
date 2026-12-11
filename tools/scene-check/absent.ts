// 「없다 · 안 보인다 · 사라졌다」 전수 검사 (2026-12-11 사용자: 「우주선이 안 보였어요」인데 우주선이 그림에 있다).
// 화면 없이 장면 계획(planPages)만으로, 글이 없다고 한 물건이 그 쪽(과 다시 찾기 전의 다음 쪽들) 장면에 그려지는지 센다.
//   그 쪽     글이 없다고 한 바로 그 쪽에 그 물건이 그려짐
//   다음 쪽   다시 보였다 · 찾았다는 말이 나오기 전인데, 같은 장소의 다음 쪽에 그 물건이 그려짐
// 묶기 · 실행 (개발 서버 없이):
//   npx esbuild tools/scene-check/absent.ts --bundle --platform=node --format=esm --alias:@=./src \
//     --define:import.meta.env='{"BASE_URL":"/","MODE":"production"}' --outfile=tools/scene-check/out/absent.mjs
//   node tools/scene-check/out/absent.mjs [묶음 파일=all-long.json]     (ONE=번호 면 그 이야기의 쪽마다 그린 것을 찍는다)
import fs from "node:fs";
import { planPages, thingsFor } from "@/features/scene/plan";
import { CHOICES, choicesFor } from "@/features/story/choices";
import type { BookPage } from "@/types/story";

const FILE = process.argv[2] ?? "all-long.json";
const cases = JSON.parse(fs.readFileSync(`tools/scene-check/out/${FILE}`, "utf8"));
const fill = (t: string) => t.replace(/\{이름\}/g, "토토").replace(/\{조사:([^}]+)\}/g, "$1");
const idOf = (kind: "place" | "problem", label: string) => CHOICES[kind].find((c) => c.label === label)?.id;
const idIn = (kind: "action" | "result", label: string, problem?: string) => choicesFor(kind, problem).find((c) => c.label === label)?.id;
const nameOf = (src: string) => src.split("/").pop()!.replace(/\.webp$/, "");
const bgCache: Record<string, string[]> = {};
const bgOf = (loc: string): string[] => bgCache[loc] ??= (() => {
  try { return JSON.parse(fs.readFileSync(`public/scenes/${loc}/layout.json`, "utf8")).objects.map((o: { src: string }) => nameOf(o.src)); }
  catch { return []; }
})();

// 배경 그림 물건을 글에서 부르는 말 (plan.ts BG_WORD 와 같은 뜻, 넓게)
const BG_NAMES: [RegExp, string[]][] = [[/^(?:로켓|우주선)$/, ["rocket", "spaceship"]], [/^(?:배|보트|돛단배)$/, ["boat"]], [/^텐트$/, ["tent"]], [/^등대$/, ["lighthouse"]],
  [/^버스$/, ["bus"]], [/^집$/, ["house", "houses"]], [/^그네$/, ["swing"]], [/^미끄럼틀$/, ["slide"]], [/^벤치$/, ["bench"]], [/^분수$/, ["fountain"]],
  [/^표지판$/, ["sign", "arrow"]], [/^모래성$/, ["castle", "sandcastle"]], [/^가판대$/, ["stall"]], [/^탐사차$/, ["rover"]], [/^나무$/, ["tree", "pine"]],
  [/^바위$/, ["rock", "rocks"]], [/^(?:해|해님)$/, ["sun"]], [/^(?:달|달님)$/, ["moon"]]];
/** 그 낱말이 그려질 때의 그림 이름들 (쪽 소품은 thingsFor 에 물어보고, 배경 물건은 표에서) */
const drawnCache: Record<string, string[]> = {};
const drawnAs = (w: string): string[] => drawnCache[w] ??= [
  ...thingsFor(`${w}가 있었어요.`).map((t) => nameOf(t.src)),
  ...BG_NAMES.filter(([re]) => re.test(w)).flatMap(([, n]) => n),
];

const GONE = "안 보였|안 보여|안 보이|보이지 않|없었|없어졌|없어요|없네|없다|없이|사라졌|사라지고|사라져|잃어버렸|잃어버리|놓쳤|놓치고|떠내려갔|떠내려가|날아가 버렸|날아갔|굴러가 버렸|가 버렸|두고 왔";
// 떨어뜨린 것은 땅에 그대로 있어 뺐다. 사라지는 · 날아가는 것은 그 쪽에서 그 움직임을 보이면 맞다(움직임 · 자세가 붙은 소품)
const MOVING = /사라졌|사라지고|사라져|날아가 버렸|날아갔|떠내려갔|떠내려가|굴러가 버렸|가 버렸/;
// 「우주선이 안 보였어요」 · 「공도 어디에도 없었어요」 · 「모자를 잃어버렸어요」. 낱말 바로 뒤(꾸미는 말 둘까지)에서만
const ADV = "어디에도|어디서도|어디에서도|하나도|더는|더 이상|이제|아직|다|모두|전부|그만|벌써|이미|감쪽같이|온데간데|멀리|저 멀리|휙|훌쩍|스르르|금세|금방";
const GONE_SEN = new RegExp(`(?<![가-힣])([가-힣]{1,6}?)(?:이|가|은|는|도|을|를|마저|조차)\\s(?:(?:${ADV})\\s){0,2}(?:${GONE})`, "g");
// 아닌 것: 「소리가 사라졌어요 · 겁이 없어졌어요 · 아무도 없었어요 · 하나도 없이 · 길을 잃어버렸어요」
const NOT_THING = /^(?:소리|목소리|말|겁|힘|걱정|무서움|두려움|눈물|웃음|마음|생각|기운|아무|아무도|아무것|하나|길|수|때|데|것|곳|줄|일|틈|끝|시간|어둠|그림자|빛|바람|비|눈|구름|안개|해|달|별|친구|엄마|아빠|할머니|할아버지|선생님|사람|아이|동생|누나|언니|형|오빠|토토|나|너|우리|누구)$/;
const BACK = (w: string) => new RegExp(`${w}(?:이|가|은|는|도|을|를)?\\s(?:[가-힣]+\\s){0,3}(?:보였(?!지)|보여(?!도)|나타났|나타나|찾았|찾아냈|찾아 주|돌아왔|주웠|주워|있었(?!는데)|꺼내|건네|내밀)|${w}(?:에|으로|로)\\s(?:[가-힣]+\\s)?(?:돌아|도착|들어|올라|탔)`);

interface Hit { key: string; title: string; kind: "그 쪽" | "다음 쪽"; word: string; drawn: string; where: string; text: string }
const hits: Hit[] = [];
let pages = 0, said = 0;
const words: Record<string, number> = {};
cases.forEach((c: any, ci: number) => {
  if (!c.book) return;
  const problem = idOf("problem", c.problem);
  const picks = { place: idOf("place", c.place), problem, action: idIn("action", c.action, problem), result: idIn("result", c.result, problem) };
  const bp = c.book.pages.map((p: any) => ({ ...p, text: fill(p.text), childWords: p.child_words ?? "" })) as BookPage[];
  const plans = planPages(bp, picks as any, c.book.character_sheet ?? {}, [], "토토", c.form);
  pages += plans.length;
  const shown = (i: number) => {
    const pl = plans[i];
    return { things: (pl.things ?? []).map((t) => nameOf(t.src)), bg: bgOf(pl.location ?? "").filter((n) => !(pl.hideBg ?? []).includes(n)),
      moving: (pl.things ?? []).filter((t) => t.motion || t.pose).map((t) => nameOf(t.src)) };
  };
  if (process.env.ONE === String(ci)) plans.forEach((pl, i) => console.log(i + 1, pl.location, "소품", shown(i).things, "배경", shown(i).bg, "감춤", pl.hideBg ?? [], "|", bp[i].text));
  plans.forEach((pl, i) => {
    const plain = bp[i].text.replace(/“[^”]*”/g, " ");
    for (const m of plain.matchAll(GONE_SEN)) {
      const w = m[1];
      if (NOT_THING.test(w)) continue;
      const names = drawnAs(w);
      if (!names.length) continue;                    // 그림이 없는 낱말은 그려질 일이 없다
      said++; words[w] = (words[w] ?? 0) + 1;
      const key = `${ci}:${i + 1}`;
      const now = shown(i);
      const inThings = now.things.find((n) => names.includes(n)), inBg = now.bg.find((n) => names.includes(n));
      // 같은 쪽 뒤에서 다시 찾았으면(「없었어요. … 찾았어요!」) 그 쪽에 있어도 된다
      const after = plain.slice(m.index! + m[0].length);
      const shownGoing = !!inThings && MOVING.test(m[0]) && now.moving.includes(inThings);     // 사라지는 연출로 보여 준다
      if ((inThings || inBg) && !BACK(w).test(after) && !shownGoing)
        hits.push({ key, title: c.book.title, kind: "그 쪽", word: w, drawn: (inThings ?? inBg)!, where: inThings ? "쪽 소품" : "배경 그림", text: bp[i].text });
      // 다음 쪽들: 같은 장소이고 다시 찾았다는 말이 없는 동안
      if (BACK(w).test(after)) continue;
      for (let k = i + 1; k < plans.length; k++) {
        if (plans[k].location !== pl.location) break;
        const t = bp[k].text.replace(/“[^”]*”/g, " ");
        if (BACK(w).test(t) || new RegExp(w).test(t)) break;      // 그 낱말이 다시 나오면 그 쪽 판단에 맡긴다
        const nx = shown(k);
        const a = nx.things.find((n) => names.includes(n)), b = nx.bg.find((n) => names.includes(n));
        if (a || b) { hits.push({ key: `${ci}:${k + 1}`, title: c.book.title, kind: "다음 쪽", word: w, drawn: (a ?? b)!, where: a ? "쪽 소품" : "배경 그림", text: `(${i + 1}쪽 「${m[0]}」) ${bp[k].text}` }); break; }
      }
    }
  });
});
const by = (f: (h: Hit) => string) => Object.entries(hits.reduce((a, h) => ((a[f(h)] = (a[f(h)] ?? 0) + 1), a), {} as Record<string, number>)).sort((a, b) => b[1] - a[1]);
console.log(`${FILE}: 이야기 ${cases.length}편 · ${pages}쪽, 그림이 있는 물건을 없다고 한 말 ${said}번`);
console.log(`  글과 다르게 그려짐 ${hits.length}건 (이야기 ${new Set(hits.map((h) => h.key.split(":")[0])).size}편)`, Object.fromEntries(by((h) => h.kind)), Object.fromEntries(by((h) => h.where)));
console.log("  낱말별", by((h) => h.word).slice(0, 14).map(([w, n]) => `${w} ${n}`).join(" · "));
for (const h of hits.slice(0, Number(process.env.SHOW ?? 12))) console.log(`  [${h.key}] ${h.kind} · ${h.where} ${h.drawn} · 「${h.word}」 ${h.text.slice(0, 110)}`);
fs.writeFileSync(`tools/scene-check/out/${FILE.replace(/\.json$/, "")}-absent.json`, JSON.stringify({ pages, said, words, hits }, null, 1));
