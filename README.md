# Print Apocalypse

[Play Print Apocalypse](https://aymanal-anasi254150.github.io/print-apocalypse/) · [Run browser checks](https://aymanal-anasi254150.github.io/print-apocalypse/check.html)

**Seven shifts. One broken press. Can you beat four different decision strategies?**

Run a fictional Rotterdam print shop. A festival needs 8,000 wristbands by noon and your press just jammed. Repair it, hire a partner or split the order? Each choice changes the cash, trust, paper and machine capacity available tomorrow.

## Try it in three minutes

Open [the standalone game](docs/index.html) in a browser after downloading the project. It needs no server, accounts or API keys.

1. Choose NOVA and review the first customer request. Preview the outcome before sending your simulated reply.
2. Finish a shift and open **Time Machine**. Change one decision and watch the same events unfold. You can restore the original week.
3. In **Strategy Lab**, select 10,000 weeks. Compare ECHO with ORACLE, then inspect one week to trace a score back to seven decisions.

## A strategy can win more often and still score less

ORACLE beat ECHO in **6,651 of 10,000** matched weeks. ECHO averaged **3.26 points more**. When ECHO won, it won by 423 points on average. When it lost, it lost by 203. The objective you choose changes the recommendation.

| CEO | Decision rule | Mean score | Mean of worst fifth | Mean trust / 100 |
| --- | --- | ---: | ---: | ---: |
| ECHO | 250 sampled futures per plan with extra weight on downside | 3699.79 | 2990.85 | 92.94 |
| INK | Highest expected score this shift | 3697.11 | 2913.66 | 86.11 |
| ORACLE | Expected score up to four shifts ahead | 3696.53 | 2893.30 | 95.64 |
| NOVA | Trust weighted at 45 plus expected repeat revenue | 3610.14 | 3039.79 | 99.52 |

Every CEO gets the same job schedule and daily rolls. The final score is cash plus 15 times trust. The sample uses seed 762514. The approximate paired 95% interval for ECHO minus ORACLE runs from −3.31 to +9.83. The sample alone leaves the lead uncertain.

The [exact comparison](src/05-simulation.js) uses the same transition rules as the game. At each shift, the two risk thresholds divide the 100 possible rolls into at most three distinct outcomes. Recursing over those intervals and weighting each by its probability gives ECHO an expected advantage of **1.72 points** under independent uniform rolls and fixed strategies. The tiny difference makes INK an interesting baseline.

[Inspect all 40,000 simulated results](results/weeks.csv). The experiment varies random events across one fixed seven-job campaign. Customer messages are scripted. The results describe this simulation only.

## Development

The game uses plain JavaScript, CSS and original SVG artwork. Node.js 24 was used for the build and tests. No package installation is necessary.

```sh
npm run build
npm test
```

The build joins the numbered scripts in order into a single HTML file and generates a separate browser checker. Both are committed for offline use. The scripts share a classic browser script scope. Edit the sources and rebuild before committing.

| Location | Responsibility |
| --- | --- |
| [Campaign](src/01-campaign.js) and [economy](src/04-economy.js) | Job definitions, cost model, shared event rules |
| [Simulation](src/05-simulation.js) and [strategies](src/07-strategies.js) | Monte Carlo rollouts, paired enumeration and cached planning |
| [Lab](src/06-lab.js) | Distributions, comparisons, week explorer and CSV export |
| [Timelines](src/10-timelines.js) | Replay, alternate paths and restoration |
| [Factory](src/09-factory.js) | Isometric SVG and machine states |
| [Tests](tests) | State transitions, replay, generated markup and benchmark reproduction |

The Node tests use lightweight DOM substitutes. For browser layout and controls, open [the browser checker](docs/check.html) locally and inspect the phone, tablet and desktop previews. It runs on isolated temporary data. Browser storage for the game is optional.

## Hosting

Serve the contents of `docs/` as static files. For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main → /docs**. The browser check lives at `check.html`.

## Development disclosure

This independent portfolio project was built with Codex assistance for implementation, simulation testing and documentation. No production customer data or company systems were used.
