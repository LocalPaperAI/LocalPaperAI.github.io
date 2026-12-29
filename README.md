# LocalPaperAI Automotive Portal (`https://localpaperai.github.io/`)

Driver-friendly web portal for the open-source Hyundai, Kia, and Genesis **Gen5W_L** infotainment suite:

- **[addioCable](https://github.com/LocalPaperAI/addioCable-HyundaiCarplay)** — Wireless Apple CarPlay, Wireless Android Auto, Cluster/HUD Turn-by-Turn, and Now Playing
- **[IONIQ Tools (`ioniqApp`)](https://github.com/LocalPaperAI/ioniqApp)** — Native USM touchscreen control app, EV dashboard, battery preconditioning, auto-heat, and cockpit shortcuts
- **[Luce](https://github.com/LocalPaperAI/luce)** — Drive-mode, speed, and audio-reactive interior RGB ambient lighting

## Zero-Account Issue & Feature Relay (`worker/`)

`worker/` contains a stateless Cloudflare Worker (`wrangler.jsonc`, `src/index.ts`) that accepts bug reports, `bugreport.txt` logs, and feature requests directly from the website without requiring visitors to have a GitHub account.

To deploy or update the Worker on your Cloudflare account:

```bash
cd worker
./deploy.sh
```

`deploy.sh` authenticates with Cloudflare (`wrangler login`), prompts securely for `GITHUB_TOKEN` (a fine-grained Personal Access Token scoped to `LocalPaperAI` with **Issues: Read and write**), deploys the Worker, and writes the Worker endpoint into `../config.json`.
