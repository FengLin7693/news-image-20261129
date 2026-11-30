# news-image-20261129

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/FengLin7693/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/FengLin7693/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

Nine stories from Sunday 29 November 2026 in a single newspaper-style image.

![World News, Sunday 29 November 2026](entry.png)

## Run it

Use Node.js 22. The renderer uses the Node standard library and a local bitmap type atlas.

```sh
node main.ts
```

The default destination is `/output/entry.png`. Pass a writable directory as the sole argument if your local machine does not have a writable `/output` mount.

## Reproducibility

Two independent runs with Node.js v22.22.0 wrote the following files. Both PNGs decoded at 1024 × 1024, both were under 1 MiB, and `cmp` confirmed identical bytes.

| Run | Size | SHA-256 |
| --- | ---: | --- |
| 1 | 142,286 bytes | `0ff380571bf7f085defdd87340a32ff4ec7f5cd8878e0a48f02a3490e3bf2b1a` |
| 2 | 142,286 bytes | `0ff380571bf7f085defdd87340a32ff4ec7f5cd8878e0a48f02a3490e3bf2b1a` |

```sh
node main.ts /tmp/news-image-run-1
node main.ts /tmp/news-image-run-2
cmp /tmp/news-image-run-1/entry.png /tmp/news-image-run-2/entry.png
sha256sum /tmp/news-image-run-{1,2}/entry.png
```

The workspace root filesystem was read-only, so the two runs used separate writable workspace directories. The default path is intended for the contest sandbox.

## Sources

- Spain. The 186 seats include 132 for the PP, 52 for Vox and two Navarre allies. Sánchez conceded on election night. [El País election live coverage](https://elpais.com/espana/elecciones-generales/2026-11-29/directo-jornada-electoral-29-n-votaciones-participacion-sondeos-recuento-y-resultados.html) · [Reuters on the concession](https://www.reuters.com/world/europe/spains-pm-sanchez-concedes-defeat-election-efe-reports-2026-11-29/)
- Ukraine. Zelenskyy said Kyiv was ready to stop fighting along the current front to allow peace talks. [Al Jazeera interview](https://www.aljazeera.com/amp/video/newsfeed/2026/11/29/zelenskyy-rejects-trumps-deal-that-makes-ukraine-pay-for) · [Anadolu Agency](https://h.aa.com.tr/en/world/zelenskyy-says-ukraine-ready-for-ceasefire-along-current-front-line/4141880)
- Strait of Hormuz. The third tanker incident near Ghanam Island was an IRGC claim. [Al Jazeera live coverage](https://www.aljazeera.com/news/liveblog/2026/11/29/iran-war-live-tanker-on-fire-in-hormuz-as-fighting-in-yemen-continues)
- Israel. Netanyahu and Eisenkot met on Sunday, and reports said their unity talks stalled. Eisenkot's initial mandate ran to December 6. [The Times of Israel](https://www.timesofisrael.com/netanyahu-eisenkot-unity-talks-said-to-collapse-no-further-meetings-planned/)
- OPEC+. Iraq held up a capacity assessment, leaving 2027 output policy unresolved. [Reuters](https://www.reuters.com/business/energy/opec-set-keep-oil-output-unchanged-iran-war-capacity-rifts-persist-2026-11-29/)
- Switzerland. The arms-export amendment passed with 54.3% in favor and covers 36 partner countries. [Swissinfo](https://www.swissinfo.ch/eng/swiss-abroad-community/switzerland-today/92455270)
- Ecuador. Flooding disrupted Sunday's local elections, and at least 10 road sections had closed. [Associated Press via The Weather Channel](https://weather.com/2026/11/29/news/weather/rivers-overflow-in-peru-and-ecuador-as-a-powerful-el-nino-fuels-downpours) · [El Comercio](https://www.elcomercio.com/elecciones/ecuador-cierra-urnas-conteo-votos-noviembre/)
- United States. SpaceX publicly disputed the Washington Post report about Iranian use of Starlink in attacks against U.S. forces. [CBS News](https://www.cbsnews.com/live-updates/iran-war-trump-us-threats-diplomacy-strait-of-hormuz/)
- Qatar. Antonelli won the Grand Prix at Lusail by 31.476 seconds over Russell. [Formula 1 official results](https://www.formula1.com/en/results/2026/races/1301/qatar/race-result)

## License

Original code and layout are MIT-licensed. The bitmap glyph atlas uses DejaVu glyphs. See [TYPE-LICENSE.txt](TYPE-LICENSE.txt).
