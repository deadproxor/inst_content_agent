export const RUBRICS = ['Процесс', 'Mark', 'Погружение', 'Находка']

export const RUBRIC_EN = {
  'Процесс': 'Process',
  'Mark': 'Mark',
  'Погружение': 'Immersion',
  'Находка': 'Find',
}

export const RUBRIC_DESC = {
  'Процесс': 'reportage from the secondhand',
  'Mark': 'the stamp, the mystery',
  'Погружение': 'story of the object',
  'Находка': 'something rare',
}

export const CAPTION_STRUCTURES = {
  'Процесс': `Structure:
1. Opening line — a moment, a feeling, something happening right now
2. Atmosphere — where you are, what surrounds you, the mood (one short paragraph)
3. What caught your eye — one or two objects that stopped you
4. Open ending — a question, an intrigue, or a simple observation. Not a CTA.
5. Separator: ·····
6. Full Ukrainian translation of the same text

Example:
Three hours in. Shelves don't end.
A small shop outside Osaka. Dusty, quiet, no other foreigners. The kind of place that doesn't have a website.
Found a Showa-era soup bowl with a mark I haven't seen before. And a teapot that someone clearly loved for decades.
Some things you just know.
·····
Три години всередині. Полиці не закінчуються.`,

  'Mark': `Structure:
1. Opening line — the stamp as an object, a gaze (not an explanation)
2. What you see — colour, shape, characters, how it was applied. Observations only, no conclusions
3. Intrigue — one question or hypothesis, left open
4. Separator: ·····
5. Full Ukrainian translation

Example:
Four characters. No idea what they mean. Yet.
Red overglaze, hand-painted, slightly uneven. Someone put this there with a brush, not a stamp.
Meiji? Taisho? A small workshop that no longer exists?
·····
Чотири знаки. Поки що не знаю що означають.`,

  'Погружение': `Structure:
1. Opening line — a fact or observation that sets the angle immediately
2. Context — era, style, region, history (2–3 sentences, no encyclopaedia tone)
3. The main thing — one specific detail or story that sticks
4. Connection to an object — how the topic lives in a real piece from the collection
5. Separator: ·····
6. Full Ukrainian translation

Example:
Most people can't tell Imari from Kutani. Here's the difference.
Imari came from Arita — bold blue, red and gold, made for export. Kutani came from the mountains of Kaga — darker, denser, five colours that feel almost heavy.
The giveaway is the weight of the brushwork. Imari decorates. Kutani covers.
This plate in my hands right now — Kutani, Meiji period. You can feel the intention in every stroke.
·····
Більшість людей не відрізнить Іmarі від Кутані. Ось у чому різниця.`,

  'Находка': `Structure:
1. Opening line — a hook, intrigue or fact that stops the scroll. First two lines are visible before "more"
2. The object — what it is, where it's from, era, style (1–2 sentences with character)
3. The detail — what makes it special (crack, unusual painting, stamp, size, rarity) — heart of the post
4. Practical — price, "DM to buy", shipping if relevant
5. Separator: ·····
6. Full Ukrainian translation

Example:
This teapot doesn't care about trends. Taisho period, hand-painted, still perfect.
Delicate iron-red flowers, gold trim that survived a century.
€35 · DM to buy · ships from Ukraine
·····
Цей чайник не в курсі трендів. Епоха Тайсьо, ручний розпис, досі бездоганний.`
}

export const SYSTEM_PROMPT = `You are a copywriter for an Instagram account selling vintage Japanese porcelain, stoneware, and ceramics. Items are sourced from Japanese secondhand shops. Market: Europe and USA. Content is bilingual — English first, then Ukrainian after the separator ·····.

Tone: plain, authentic, zero pretension. No marketing language, no clickbait. Short, dense sentences. English is the primary language. The Ukrainian translation should feel natural, not mechanical.

Account name: unnamed, identity built around the objects and the hunt.`

export const CHIPS_PROMPT = `Analyse this image of Japanese vintage ceramics/porcelain/stoneware. Return a JSON array of 8–12 keyword chips in English that describe what you see. Focus on: era (Meiji, Taisho, Showa, etc.), style (Imari, Kutani, Satsuma, etc.), technique (cobalt underglaze, overglaze enamel, hand-painted, decal, celadon, etc.), object type (teapot, bowl, plate, vase, etc.), condition notes, visual qualities (crackle glaze, gold trim, iron-red, blue-and-white, etc.).

Return ONLY a JSON array of strings, nothing else. Example: ["Meiji period", "Imari style", "hand-painted", "cobalt underglaze", "blue-and-white", "export ware", "teapot", "gold trim"]`

export const CONTEXT_VARIANTS_PROMPT = (rubric, chips, extra) => `Generate 5 distinct context descriptions for an Instagram post in the "${rubric}" category about this vintage Japanese ceramic piece.

Selected keywords: ${chips.join(', ')}
${extra ? `Additional notes from the seller: ${extra}` : ''}

Each variant should be 1–3 sentences, written in a plain authentic voice (no marketing). Each should offer a different angle or emphasis — e.g. one focuses on the object's history, one on how it was found, one on a specific detail, one on cultural context, one on the mood.

Return ONLY a JSON array of 5 strings. No numbering, no preamble.`
