# Store listing: Quick Lookup

Paste these into the two dashboards. The name and the short summary come from
the package (`src/_locales/`), so they are not typed in.

| Field | Value |
|---|---|
| Name | Quick Lookup |
| Category (Chrome) | Education |
| Categories (Firefox) | Language Support, Search Tools |
| Language | English; add Turkish from the language list on the Chrome listing tab |
| Homepage URL | https://tools.mdemirbas.com/quick-lookup-extension/ |
| Support URL | https://github.com/mmdemirbas/quick-lookup-extension/issues |
| Privacy policy URL | https://github.com/mmdemirbas/quick-lookup-extension/blob/main/docs/store/privacy-policy.md |
| License (Firefox) | MIT |
| Mature content | No |

## Images

All in `images/`. Rebuild with `npm run build && node tools/store-images.mjs`.

| Upload as | File |
|---|---|
| Store icon, 128x128 | `icon-128.png` |
| Screenshot 1, 1280x800 | `screenshot-1-word.png` |
| Screenshot 2 | `screenshot-2-term-on-page.png` |
| Screenshot 3 | `screenshot-3-dark.png` |
| Screenshot 4 | `screenshot-4-settings.png` |
| Small promo tile, 440x280 | `promo-small-440x280.png` |
| Marquee, 1400x560 (optional) | `promo-marquee-1400x560.png` |

Captions for Firefox, in order:

1. A word: pronunciation, how common it is, and its definitions. / Bir sözcük: okunuşu, ne kadar yaygın olduğu ve tanımları.
2. A term the page defines: the card quotes that sentence. / Sayfanın tanımladığı bir terim: kart o cümleyi alıntılar.
3. Follows a dark page. / Koyu sayfada koyu görünür.
4. Choose what opens the card. / Kartı neyin açacağını siz seçin.

## Short summary

Chrome takes it from the package (121 and 114 characters). Paste the same
sentence into the Firefox "Summary" field.

- **EN:** Select a word on any page and read its meaning in a card under it. Dictionary, encyclopedia and tech sources. No account.
- **TR:** Bir sözcüğü seçin, anlamını altında açılan kartta okuyun. Sözlük, ansiklopedi ve teknik kaynaklar. Hesap gerekmez.

## Detailed description, English

```text
Select a word, a name or a technical term and read about it in a card under the selection, without leaving the page.

WHAT THE CARD SHOWS
- A word: pronunciation, how common it is, definitions, related words and example sentences.
- A name: a short Wikipedia summary.
- A technical term: when a sentence on the page defines it, the card quotes that sentence. Tag descriptions from Stack Exchange and, on pages about JavaScript, Python or Rust, the package's version and licence.
- Every definition links to the page it came from.

HOW YOU CONTROL IT
- Open the card on selection, from a small handle, with a modifier key, or not at all. Set it per site.
- Drag a card to keep it and compare two words side by side.
- Install dictd or StarDict dictionary files and look words up offline.
- Copy a card as text, Markdown or an Anki note, with the sentence you met the word in.

WHAT LEAVES YOUR BROWSER
- The selected text goes to the sources that answer it: Wiktionary, Wikipedia, freedictionaryapi.com, Datamuse, Tatoeba, Stack Exchange, npm, PyPI, crates.io and MDN. With the default setting this happens when you select text; choose the handle or a modifier key if you would rather decide each time.
- Online translation (Google Translate or MyMemory) is off until you switch it on.
- Optional: right-click a page and ask Claude about it, with your own Anthropic API key. That sends the page to Anthropic, and only for the page you chose. Anthropic bills you for it.
- No analytics, no ads, no account, and the developer receives none of your data.

WHAT IT DOES NOT DO
- It is not a full-page translator.
- The interface is in English. Definitions come mostly from English sources.

Open source (MIT): https://github.com/mmdemirbas/quick-lookup-extension
```

## Detailed description, Turkish

```text
Bir sözcük, özel ad ya da teknik terim seçin; sayfadan ayrılmadan, seçimin altında açılan kartta okuyun.

KARTTA NE VAR
- Sözcük: okunuş, ne kadar yaygın olduğu, tanımlar, ilişkili sözcükler ve örnek cümleler.
- Özel ad: kısa bir Wikipedia özeti.
- Teknik terim: sayfada onu tanımlayan bir cümle varsa kart o cümleyi alıntılar. Stack Exchange etiket açıklamaları ve JavaScript, Python ya da Rust sayfalarında paketin sürümü ile lisansı.
- Her tanım, alındığı sayfaya bağlantı verir.

DENETİM SİZDE
- Kart seçince, küçük bir düğmeyle, bir değiştirici tuşla açılsın ya da hiç açılmasın; her site için ayrı ayarlayın.
- Kartı sürükleyip sabitleyin, iki sözcüğü yan yana karşılaştırın.
- dictd veya StarDict sözlük dosyalarını yükleyin, çevrimdışı arayın.
- Kartı düz metin, Markdown ya da Anki notu olarak, sözcüğü gördüğünüz cümleyle birlikte kopyalayın.

TARAYICINIZDAN NE ÇIKAR
- Seçtiğiniz metin, yanıtı verecek kaynaklara gönderilir: Wiktionary, Wikipedia, freedictionaryapi.com, Datamuse, Tatoeba, Stack Exchange, npm, PyPI, crates.io ve MDN. Varsayılan ayarda bu, metni seçtiğiniz anda olur; her seferinde kendiniz karar vermek isterseniz düğmeyi ya da değiştirici tuşu seçin.
- Çevrimiçi çeviri (Google Çeviri ya da MyMemory), siz açana kadar kapalıdır.
- İsteğe bağlı: bir sayfaya sağ tıklayıp kendi Anthropic API anahtarınızla Claude'a o sayfayı sorun. Yalnızca seçtiğiniz sayfa Anthropic'e gönderilir. Ücretini Anthropic sizden alır.
- Ölçümleme yok, reklam yok, hesap yok; geliştiriciye hiçbir veriniz ulaşmaz.

NE YAPMAZ
- Bütün sayfayı çeviren bir araç değildir.
- Arayüz İngilizcedir. Tanımlar çoğunlukla İngilizce kaynaklardan gelir.

Açık kaynak (MIT): https://github.com/mmdemirbas/quick-lookup-extension
```
