// Skills: Claude が必要なときに読む Skill（SKILL.md）を配る
import { memorySkillFiles, SkillsExtension } from "@modelcontextprotocol/server/ext/skills";

// Skill の本文（SKILL.md）。ここが唯一の元のファイル。直したら、もう一度デプロイする
// 本文にバッククォートや ${ は書けない（テンプレートが途中で切れる）
export const skillMd = String.raw`---
name: english-word-notes
description: 英語の文や単語についての質問（意味・訳・使い方・言い換え・添削）に答えるときに使う。答えの最後に短い「単語メモ」を付ける。英語が出てこない質問には使わない。
---

# 単語メモ

## 答える順番

1. 質問への答えを、ふだんどおり先に書く。前置きで単語の説明を始めない
2. 最後に「単語メモ」を付ける。補足はこの末尾にだけ書き、本文には混ぜない

## 単語メモの書き方

- 質問や答えに出てきた英語から、2〜3 語まで選ぶ
- 中学で習う基本語（like、make、today など）は選ばない。選べる語が 1 つなら 1 語でよい。なければ付けない
- 1 語につき、単語・発音記号（IPA）・この文での意味・短い例文（英語と訳）を書く
- 辞書の意味を並べず、今の文での意味を 1 つだけ書く

英語が出てこない質問には、単語メモを付けない。

## 良い例

質問: 「Could you elaborate on that?」はどういう意味？

答え:

「それについて、もう少し詳しく教えていただけますか？」という意味です。会議で相手に説明を足してほしいときに使う、ていねいな言い方です。

---

**単語メモ**

- **elaborate** /ɪˈlæbəreɪt/: 詳しく説明する
  - He didn't elaborate on the plan. （彼はその計画を詳しく説明しなかった。）
`;

// McpServer の extensions に渡すと、skills/list・skills/get・resources/read で配られる
export const englishSkill = await SkillsExtension.load(
  // キーのフォルダ名は、SKILL.md の name と同じにする
  memorySkillFiles({ "english-word-notes/SKILL.md": skillMd }),
  { strict: true }, // 書き方が規格に合わなければ、起動で失敗させる
);
