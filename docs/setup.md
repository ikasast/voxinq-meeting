# Setup

Voxinq Meeting runs on a single machine that hosts everything: the web app, PostgreSQL, the
STT service, speaker separation, and the LLM. A browser — including a phone — connects to it.

## Which way to install

| | you install first | best for |
| --- | --- | --- |
| **[A. Docker](#a-docker)** | Docker Desktop | most people — one command, nothing else on the host |
| **[B. Without Docker](#b-without-docker-voxinq)** | `brew` or `scoop` | no Docker, and the only way to get Metal on a Mac |
| **[C. Native](#c-native-install)** | Node, Python, PostgreSQL, Ollama | working on the code |

All three end up at `http://localhost:3000`, with the same data and the same features. Read
**[Prerequisites](#prerequisites)** first if you are not sure what your machine can do — or,
if a terminal is not where you want to be, go straight to
**[Without the command line](#without-the-command-line-windows-docker-desktop)**.

## Prerequisites

An **NVIDIA GPU with CUDA** (8 GB of VRAM is plenty) gives the best experience, but is **not
required** — the table below is what changes without one.

Whatever the GPU, plan on **16 GB of memory** and **about 40 GB free** (about 20 GB without a
GPU): the CUDA transcription image is 21 GB unpacked (1.8 GB for the CPU one), Ollama's image
about 9 GB, and a minutes model about 5 GB.

### What has actually been run

The support table below says what the code *chooses*. This one says where that has been seen to
work, because the two are not the same thing and the second is the one that can bite you.

| | status |
| --- | --- |
| **Windows 11 + NVIDIA, Docker** | ✅ the development and production host — every release runs here |
| **Windows 11 + NVIDIA, native** | ✅ how it ran before the Docker cutover |
| **Windows, `voxinq` via Scoop** | ✅ installed from the bucket, `setup` and `start` from what it placed |
| **x86 CPU only, no GPU** | ✅ recognition and the deferred path measured on one; not lived in |
| **Linux + NVIDIA** | ⚠️ the images are built and pulled for it, but nobody here runs it daily |
| **macOS, `voxinq` via Homebrew** | ⚠️ `brew install` and the CLI verified on an Apple silicon CI runner; `setup` and `start` never run there |
| **Linux, `voxinq` via Homebrew** | ⚠️ the formula is the same one; nothing has installed it on Linux |
| **Apple silicon, native (Metal)** | ⚠️ chosen by the code and never run: the wheel's Metal was confirmed on a CI runner's virtual GPU, which is not a Mac |
| **Apple silicon, Docker (CPU images)** | ⚠️ images built for arm64, not run on the hardware |
| **AMD / Intel GPU** | ⚠️ falls back to the CPU by design; the fallback is measured, the machines are not owned |
| **Android app, Pixel 9 (Android 17)** | ✅ five minutes of screen-off recording under forced deep Doze, every line saved; ⚠️ the hour-long run with real recognition and diarization is still to do, and the network queue, the meeting notice and sharing a recording were verified on the Android 16 emulator only |

Nothing here is a promise that the ⚠️ rows are broken — they are the rows where a report from
someone who has the hardware would be worth more than anything written here. Please open an
issue either way.

### What runs on what

Every machine here works. What differs is whether transcription keeps up with speech: the ones
that can show you text during the meeting, and the ones that transcribe when it ends.

| your machine | transcription | when you see the text | speaker separation |
| --- | --- | --- | --- |
| **NVIDIA GPU** | faster-whisper on CUDA | **as you speak** | pyannote (GPU) |
| **Apple silicon**, native install | whisper.cpp on Metal | **as you speak** | sherpa-onnx (CPU) |
| **Apple silicon**, Docker | whisper.cpp on the CPU — see below | when the meeting ends | sherpa-onnx (CPU) |
| **AMD / Intel GPU** | whisper.cpp on the **CPU** — the GPU is not used | when the meeting ends | sherpa-onnx (CPU) |
| **CPU only** | whisper.cpp on the CPU | when the meeting ends | sherpa-onnx (CPU) |

#### And the minutes?

The table above stops at speaker separation, but writing the minutes is a third stage, and on a
machine without a GPU it is the slowest of the three. Ollama falls back to the CPU, where the
model has to read the whole transcript before it writes anything.

Measured on the same 16-core x86 CPU as the transcription figure below, with an 8B model and no
GPU: **31 tokens/second reading, 6.5 tokens/second writing**. A meeting that fills the default
24k-token budget therefore spends **around 13 minutes being read and another 3–4 being written**
— a quarter of an hour for one set of minutes, against under a minute on an 8 GB card.

It works, and it is unattended — minutes generate in the background and the app tells you when
they are done. But if that is too slow, there are two ways out, in `Settings → LLM`:

- **A smaller model.** Something in the 3B class runs several times faster and still writes
  serviceable minutes for a straightforward meeting. Not measured here, so try it against one
  of your own before committing to it.
- **Another machine.** The LLM is reached over HTTP and does not have to be local: point it at
  Ollama or vLLM on a machine that does have a GPU, or at Anthropic or OpenAI. See
  [LLM providers](llm-providers.md). Sending it off the machine means the finished transcript
  goes to that endpoint — a deliberate choice, and off by default.

The audio never goes anywhere in either case: only the transcript is sent, and only to the
endpoint you name.

A machine with no GPU acceleration **records the meeting and transcribes it in one pass at the
end**, rather than trying to keep up and falling behind. What is lost is the text during the
meeting.

The transcript is not worse for it. On public Japanese speech with human transcriptions, the
CPU path got **11.2%** of characters wrong against the GPU path's **10.5%**, both running
`large-v3-turbo`, and recognised a whole file at 0.72 of its length — an hour's meeting is text
about 43 minutes after it ends. The figures, why the paths once differed, and how to run the same
measurement are in [Benchmarks](benchmarks.md). Everything after that (minutes, speaker
separation, search) is unchanged. `STT_LIVE_TRANSCRIPTION=1` forces live recognition anyway on
a machine you know is fast enough.

**An AMD or Intel GPU does not accelerate anything here.** whisper.cpp supports Vulkan
upstream, but the pywhispercpp wheels for Linux and Windows are CPU builds, so such a machine
performs exactly like a CPU-only one. Measured on a 16-core x86 CPU with a real Japanese
meeting, the default `large-v3-turbo` runs at **2.8x the length of the audio** — which is why
those machines transcribe at the end instead: recognising live would leave ~39 minutes
unprocessed at the moment you press stop on an hour-long meeting, and take another hour and a
half to catch up. More threads do not help; it is memory-bandwidth bound.

**Metal is not available inside Docker**, on any Mac: Docker Desktop runs a Linux VM with no
GPU passthrough. So an Apple silicon machine gets live transcription from a *native* install
and deferred transcription from the containers — the same laptop, two different answers. The
containers are far easier to set up, which is the trade.

A Radeon *can* still be used for the minutes: Ollama has ROCm builds, and it is a separate
service. Only the transcription and diarization stay on the CPU. The same applies to a Mac:
running Ollama natively gets it Metal, and Settings → LLM can point at
`http://host.docker.internal:11434`.

## A. Docker

Brings up PostgreSQL, the web app, the STT service and Ollama together. You still need the
NVIDIA driver on the host, but not Node, Python, PostgreSQL or Ollama.

**Additionally required:** [Docker Compose](https://docs.docker.com/compose/) and the
[NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
(on Windows: Docker Desktop with the WSL2 backend, where GPU support is built in).

**No clone needed** — the images are published, so one file is the whole install:

```bash
mkdir voxinq && cd voxinq
curl -O https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/docker-compose.yml
```

**There are no passwords to invent.** The ones the services share — the database's, and the keys
the web app signs and encrypts with — are generated on the first start by the compose file's
`init-secrets` service and kept in volumes. A `.env` beside the compose file is optional, and is
for the settings that are yours to choose: your timezone, and the address a phone uses
([what to put in it](#filling-in-env)). Anything it sets wins over a generated value, which is
also why an install from before 4.10, whose `.env` already has them, carries on unchanged.

**Two questions before you start it**, because both change what gets downloaded — the first
pull is around 7.5 GB compressed — 21 GB once unpacked — and neither is worth doing twice.

**Is there an NVIDIA GPU on this machine?** If not, use the CPU images: multi-arch, so they
also run on Apple silicon, and about 1.8 GB on disk rather than 21 because nothing CUDA-shaped
is in
them. Either add the override to the command below, or make the same two edits in
`docker-compose.yml` — the `-cpu` image tag and no `deploy:` block. What that costs is in
[what runs on what](#what-runs-on-what).

```bash
curl -O https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/docker-compose.cpu.yml
```

**Is Ollama already running on this machine?** Then the bundled one is a second copy of the
same program downloading the same models again. Put `OLLAMA_PROFILE=external` in `.env`, or
delete the `ollama` service from `docker-compose.yml`, and afterwards point **Settings → LLM**
at `http://host.docker.internal:11434` — see
[LLM providers](llm-providers.md#using-an-ollama-you-already-have-docker-installs) for the two
things the host's Ollama needs.

Then start it:

```bash
docker compose up -d                                              # NVIDIA GPU
docker compose -f docker-compose.yml -f docker-compose.cpu.yml up -d   # everything else
```

<details>
<summary>Building from a checkout instead</summary>

For development, or to run a change that has not been released:

```bash
git clone https://github.com/ikasast/voxinq-meeting.git
cd voxinq-meeting
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

</details>

### Without the command line (Windows, Docker Desktop)

Everything above assumes a terminal. On Windows it can be done almost entirely with the mouse
— **one command, once**, and after that Docker Desktop's own buttons run it.

1. **Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)** and restart
   when it asks. On an NVIDIA machine, keep the WSL2 backend it offers by default: GPU support
   is built into it.

2. **Make a folder for it** — File Explorer, right-click → *New* → *Folder*. `C:\voxinq` will
   do. Everything Voxinq needs on the host lives in this one folder.

3. **Save the compose file into it from your browser.** Open
   [`docker-compose.yml`](https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/docker-compose.yml),
   then Ctrl+S. That is the whole install; the passwords it needs are generated when it first
   starts.

4. **Optional: a `.env` for your own settings.** Nothing in it is needed, a phone included:
   the page finds the transcription service from its own address. To change something from
   the [table below](#filling-in-env), write it in Notepad and save into the folder with the
   name in quotes, `".env"`, or Notepad saves it as `.env.txt`.

5. **Start it.** Open Docker Desktop and use its built-in terminal (the `>_` button along the
   bottom), or PowerShell in the folder. This is the one command:

   ```powershell
   cd C:\voxinq
   docker compose up -d
   ```

   The first start downloads about 7.5 GB, unpacks to about 21 GB, and takes a while.
   **Without an NVIDIA GPU**, also
   save [`docker-compose.cpu.yml`](https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/docker-compose.cpu.yml)
   into the folder and use `docker compose -f docker-compose.yml -f docker-compose.cpu.yml up -d`
   instead — under 0.5 GB to download and 1.8 GB on disk.

6. **Open it.** In Docker Desktop → **Containers**, the `web` row shows `3000:3000` as a
   link — click it, or go to `http://localhost:3000`.

7. **Follow the checklist on the home page.** It sets your time zone from the browser's,
   downloads the model that writes the minutes (about 5 GB, one button), says whether the GPU
   is in use, and ticks the phone off once one reaches the transcription service. It is shown
   to whoever runs the machine until they close it.

**From then on there is no command line at all.** The Containers view starts and stops the
whole project with one button, shows each service's logs on its own tab, and survives reboots
on its own (the services are set to restart unless you stop them). To update, press the pull
icon on the project in the **Images** view, then start it again.

### Filling in `.env`

**Nothing in it is required.** Start with no file, or an empty one, and add a line when you want
what it does. [`.env.example`](https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/.env.example)
has every setting with an explanation.

| Setting | Needed? | What to put there |
| --- | --- | --- |
| `TZ` | Rarely | Your timezone, e.g. `Asia/Tokyo`. A container has none of its own, so without it meeting dates on the list and in exports show in UTC — but the checklist on the home page offers the browser's zone, and **Administration → This machine** changes it, which wins over this |
| `STT_WS_URL` | Rarely | Where the browser reaches transcription. **Unset, the page works it out from its own address:** `https://<host>/` finds `wss://<host>:8443/ws` (the layout of `tailscale serve` and of the [Tailscale container](remote-access.md#tailscale-in-a-container)), and `http://localhost:3000` finds `ws://localhost:8000/ws`. Set it only for another layout, e.g. `wss://stt.example.com/ws` |
| `COMPOSE_PROFILES` | To run Tailscale in a container | `tailscale` starts Tailscale beside the app, instead of on the PC → [Tailscale in a container](remote-access.md#tailscale-in-a-container). `TS_AUTHKEY` and `TS_HOSTNAME` go with it |
| `APP_PASSWORD` | Before exposing it | A login password. Without it, anyone who can reach the address gets in. Only relevant once the app is reachable beyond your own machine. **Creating the first account replaces the password as the way in** — see [Accounts](usage.md#accounts). The cookie it signs in with is signed by a generated `APP_SESSION_SECRET` |
| `VOXINQ_SIGNUP` | Rarely | `closed` stops new accounts being created; the default `open` lets a tailnet identity nobody has seen become one |
| `WEB_PORT` `STT_PORT` `DB_PORT` `OLLAMA_PORT` | Only on a clash | Compose fails with "port is already allocated" rather than sharing. [Which to change](#already-using-one-of-these-ports) |
| `VOXINQ_VERSION` | Rarely | Pins the image version instead of following `latest`, e.g. `v4.0.0`. Leave it unset to follow the newest stable release. Prereleases never move `latest`, so a beta or rc has to be named here. `v3.9.2` is the last 3.x release and `v1.5.0` the last 1.x — pin one to stay on that line |
| `NEXT_PUBLIC_STT_WS_URL` | **Ignore on Docker** | Native installs only — it is compiled into the bundle. The published image reads `STT_WS_URL` at runtime instead |
| `POSTGRES_PASSWORD` `DATABASE_URL` | **Leave unset** on a new install | Generated, and built from the generated password. **An install from before 4.10 has them: keep them.** The database keeps the password it was created with, so removing the line would lock the web app out |
| `VOXINQ_STT_SECRET` `VOXINQ_KEY_SECRET` `APP_SESSION_SECRET` | Rarely | Generated when unset. Set one only to choose the value yourself |

Everything else — transcription model, glossary, minutes format, LLM provider, API keys —
lives in **Settings** in the app, not in `.env`. Full reference: [Configuration](configuration.md).

Then start it:

```bash
docker compose up -d
```

Open `http://localhost:3000`. The checklist on the home page takes it from there: the time
zone, the model that writes the minutes, and a phone. To fetch the model from the command line
instead, `docker compose exec ollama ollama pull qwen3:8b`. **Settings → LLM** already points at the
bundled Ollama, because the compose file addresses it by service name.

The second command can also be left out: **Settings → LLM** says whether the model named there
is installed, and an administrator can download it from that field. The download runs on the
server and carries on if the page is closed.

Budget for the first run: the STT image carries the CUDA runtime for transcription, so it is a
large pull. Model weights download separately on first use and are cached in a volume,
so that happens once. The first recording of a session still takes tens of seconds to warm the
model.

### `docker-compose.yml` is yours after you download it

`docker compose pull` updates the images. It does not touch `docker-compose.yml` — so edit it
freely: delete a service you do not want, change a port, drop the GPU reservations. Nothing
will overwrite that.

The other side of the same fact is that a release changing the compose file does not reach you
on its own. When a release note mentions it, diff yours against the current one and take what
you want:

```bash
curl -s https://raw.githubusercontent.com/ikasast/voxinq-meeting/release/docker-compose.yml   | diff docker-compose.yml - 
```

Nothing here breaks if you never do it. An older compose file keeps working; it just does not
have the newer options.

### Already using one of these ports?

Compose fails on a bind error rather than sharing a port, and **a local PostgreSQL on 5432 is
the common case**. Set the ones you need in `.env`; the containers still reach each other by
name, so only access from the host moves:

```bash
WEB_PORT=3100
DB_PORT=127.0.0.1:5433
OLLAMA_PORT=127.0.0.1:11435
STT_PORT=8100          # the page follows this unless STT_WS_URL names an address
```

Useful commands:

```bash
docker compose logs -f web stt     # follow logs
docker compose pull && docker compose up -d   # upgrade to the current images
docker compose down                # stop (volumes, and so your data, are kept)
docker compose up -d web           # web only — for a viewer-only host pointing DATABASE_URL elsewhere
```

## B. Without Docker (`voxinq`)

`voxinq` **bundles PostgreSQL** — the hardest prerequisite in a native install — and runs
everything in the background. Node and Python come from the package manager.

### From a package manager

The shortest route, and the one that needs no signed installer: `brew` and `scoop` unpack the
archive themselves, so macOS never attaches a quarantine attribute and Gatekeeper is never
consulted.

```bash
brew install ikasast/voxinq/voxinq                                          # macOS, Linux
scoop bucket add voxinq https://github.com/ikasast/scoop-voxinq             # Windows
scoop install voxinq
```

Then finish the install — it takes several minutes and needs the network:

```bash
voxinq setup
voxinq start
```

Node and Python come as dependencies rather than bundled copies, which is what a package
manager is for. PostgreSQL *is* bundled. Minutes need an LLM: install Ollama, or point
Settings → LLM at a cloud model.

> **Status.** The definitions live in [`packaging/`](../packaging/) and are published from a tap
> and a bucket. Both are now installed from by CI — on macOS and on Windows, whenever either
> definition changes and once a week besides. That is how the formula's failure on macOS was
> found: it had been published and unrun since v2.0.0-beta.3, and `brew install` was exiting
> non-zero after printing its summary, because the bundled PostgreSQL binaries it put in the
> keg could not be relocated. Fixed in 2.1.2.
>
> What CI covers is the install and the CLI answering. `voxinq setup` downloads speech models
> and takes minutes, so it stops short of that; `setup` and `start` are verified on Windows.

### From a checkout

The native install above needs PostgreSQL installed and running before anything else works,
and then two terminals to keep it up. The `voxinq` launcher removes both: it **bundles
PostgreSQL** and starts everything in the background.

```bash
cd cli && npm install && npm link      # once
voxinq setup                            # dependencies, build, both service venvs, models
voxinq start                            # brings it all up and opens a browser
voxinq status
voxinq stop
```

`voxinq autostart on` registers it to start when you log in — a Task Scheduler task on Windows,
a LaunchAgent on macOS, a systemd user service on Linux — and `off` removes it again. No
elevation needed on any of them.

`voxinq setup` is the cross-platform equivalent of the shell scripts above, and is also how you
upgrade after pulling new code. It needs Node 22+ and Python 3.11+ on the machine; everything
else it installs itself.

Two things to know on **Windows**:

- **pyannote installs and runs, through a slightly different route.** `torchcodec`, which
  pyannote reads audio through, is not published for Windows on the CUDA wheel index, so setup
  takes it from PyPI there instead — verified working: `torchcodec 0.16.0+cpu` alongside
  `torch 2.11.0+cu128`, and a real diarization run on GPU. If that install ever fails, setup
  says so and carries on: speaker separation still works on the ONNX backend, which is less
  accurate on long meetings.
- **Install somewhere with a short path.** Some Python packages nest deeply enough to exceed
  the 260-character limit, and pip fails part way through with a missing-file error. Either
  install under something like `C:\voxinq`, or enable long-path support (pip prints the link).

Data lives outside the install directory (`%LOCALAPPDATA%\voxinq`,
`~/Library/Application Support/voxinq`, `~/.local/share/voxinq`), so reinstalling or upgrading
the app cannot delete it. Ports are chosen at start time, so it does not collide with anything
already running — including a Docker install of Voxinq on the same machine.

One thing to know: the bundled PostgreSQL ships the **server** binaries only, with no `psql`
or `pg_dump`. Back up with **Settings → Export** instead. See [cli/README.md](../cli/README.md).

## C. Native install

**Install first** — this is the only route that expects them on the host; A and B bring their
own:

- **Node.js** 20+
- **Python** 3.11
- **PostgreSQL** 17 (running, with a database you can connect to)
- **[Ollama](https://ollama.com)** (default LLM) — or any OpenAI-compatible endpoint

### One-shot script

```bash
git clone https://github.com/ikasast/voxinq-meeting.git
cd voxinq-meeting
./scripts/setup.sh      # Windows: .\scripts\setup.ps1
```

The script is **idempotent** (safe to re-run) and does, in order:

1. Checks the prerequisites above and tells you what is missing.
2. `npm install`
3. Creates `.env` from `.env.example` and asks for your `DATABASE_URL`.
4. `npx prisma migrate deploy` — creates/updates the DB schema.
5. Creates the STT venv (`stt-service/.venv`) and installs its requirements.
6. Pulls the default LLM (`ollama pull qwen3:8b`).

For speaker diarization (optional), add the flag:

```bash
./scripts/setup.sh --diarization      # Windows: .\scripts\setup.ps1 -Diarization
```

That installs sherpa-onnx into `diarization/.venv` and downloads two ONNX models (~33 MB) — no
account, no token. On a machine with an NVIDIA GPU, also install the more accurate pyannote
backend into the same venv and set `HF_TOKEN` (see [Speaker separation](#speaker-separation)):

```bash
diarization/.venv/bin/pip install torch torchaudio torchcodec --index-url https://download.pytorch.org/whl/cu128
diarization/.venv/bin/pip install -r diarization/requirements-pyannote.txt
```

### Starting it

```bash
./scripts/start.sh      # Windows: .\scripts\start.ps1
```

Starts the STT service in the background (reusing it if already running), builds the web app
if needed, and serves it at `http://localhost:3000`. Ctrl+C stops both.

> ⚡ Always serve a **production build** (`start` does). `npm run dev` breaks hydration when
> accessed cross-origin (e.g. over Tailscale).

### Manual install (what the script does)

<details>
<summary>Step-by-step manual setup</summary>

#### 1. Web app

```bash
npm install
cp .env.example .env        # then set DATABASE_URL
npx prisma migrate deploy   # create/update the DB schema
```

#### 2. LLM (Ollama, default)

```bash
ollama pull qwen3:8b   # fits 8 GB VRAM
```

Prefer a bigger model or an external GPU? See **[LLM providers](llm-providers.md)**.

#### 3. STT service (separate Python venv)

```bash
cd stt-service
python -m venv .venv
. .venv/Scripts/activate            # Linux: source .venv/bin/activate
pip install -r requirements.txt
cd ..
```

#### 4. Speaker separation (optional, separate venv)

The ONNX backend, which is what runs without CUDA and needs no account:

```bash
cd diarization
python -m venv .venv
. .venv/Scripts/activate          # Linux/macOS: . .venv/bin/activate
pip install -r requirements.txt
python fetch_models.py            # the two ONNX models (~33 MB). Without this it cannot run.
cd ..
```

On a machine with an NVIDIA GPU, add pyannote as well — it is the more accurate backend and
the one `diarize.py` then selects. Several gigabytes, and it needs `HF_TOKEN`:

```bash
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu128
pip install torchcodec --index-url https://download.pytorch.org/whl/cu128   # Windows: omit the index
pip install -r requirements-pyannote.txt
```

#### 5. Run

Give both the same `STT_SECRET`, so the transcription service answers only the web app
([configuration](configuration.md)). Any long random string; without it the service answers
anybody who can reach port 8000.

```bash
export STT_SECRET="the-same-long-random-string-for-both"

# STT service (GPU)
cd stt-service && . .venv/Scripts/activate && python -m uvicorn server:app --host 0.0.0.0 --port 8000

# Web app (production build)
npm run build && npm start
```

</details>

</details>

## After installing

### Check that it works

Installed and usable in a meeting are not the same thing, so run one short meeting through from the
phone before the first real one:

- [ ] Voxinq opens on the phone
- [ ] **New meeting** → **Record now**, then **Check the microphone** on the meeting's page shows the level moving
- [ ] Start recording and speak — text appears (without a GPU, it appears after you end the meeting)
- [ ] **Stop** → **End and keep the transcript**, then **Generate minutes** on the meeting's page — the minutes appear there
- [ ] With Speaker separation on, **Stop** → **End and diarize** — the lines are split by speaker

If separating speakers fails on an NVIDIA PC, it needs a Hugging Face token (`HF_TOKEN`) —
see [Speaker separation](#speaker-separation). Without an NVIDIA GPU no token is needed. Anything
else: [Troubleshooting](troubleshooting.md).

After a restart, Voxinq comes back up with Docker Desktop, which starts at sign-in by default.

### What works right away

Worth knowing in which order things start needing setup, so a missing step looks like a missing
step rather than a broken install:

| Step | Works immediately? |
| --- | --- |
| Recording | ✅ |
| Live transcription *as you speak* | ✅ with an NVIDIA GPU or Apple silicon; elsewhere the text arrives when the meeting ends ([why](#what-runs-on-what)) |
| Playing a recording back, editing utterances | ✅ |
| Generating minutes | ✅ once `ollama pull` has finished |
| Recording **from a phone** | Needs an HTTPS address the phone reaches — `tailscale serve`, or the [Tailscale container](remote-access.md#tailscale-in-a-container) |
| **Telling speakers apart** (diarization) | ✅ without a GPU. With an NVIDIA GPU it uses pyannote, which needs `HF_TOKEN` first ([how](#getting-a-hugging-face-token-nvidia-gpus-only)) |
| Voice profiles (naming speakers automatically) | Same as above — it uses the same model |
| **Recognising speech somewhere else** (Groq, Gemini, your own whisper box) | Nothing to install: add an endpoint in **Settings → Transcription** and pick it at *Re-transcribe*. Off until you do ([details](configuration.md#recognising-speech-somewhere-else)) |

### Speaker separation

**Diarize** on a finished meeting splits it by speaker; name them once and **Voice profiles**
will recognise those people in later meetings.

Which engine does the work depends on the machine, and so does whether you need to set anything
up:

| your machine | engine | setup |
| --- | --- | --- |
| NVIDIA GPU | pyannote | needs a Hugging Face token — see below |
| anything else (Mac, AMD/Intel GPU, CPU) | sherpa-onnx | nothing; the models ship with the image |

pyannote is somewhat more accurate — a point or so overall, a few more on clear lines
([measured](benchmarks.md#speaker-separation-english)) — which is why it is preferred where it
can run. It cannot run usefully without CUDA — on a CPU it takes about as long as the meeting
itself — so machines without a GPU get sherpa-onnx, which runs at roughly five times real time
and needs no account anywhere.

Set `DIA_BACKEND=pyannote` or `DIA_BACKEND=sherpa` in `.env` to override the choice. Forcing
one that cannot run is an error rather than a silent fallback.

#### Getting a Hugging Face token (NVIDIA GPUs only)

Free, and about three minutes. Without it, Diarize on a CUDA machine fails with an
authentication error for a model you have never heard of.

1. Create an account at [huggingface.co](https://huggingface.co/join).
2. Open [pyannote/speaker-diarization-community-1](https://huggingface.co/pyannote/speaker-diarization-community-1)
   and accept the terms. The page grants access immediately.
3. Go to [Settings → Access Tokens](https://huggingface.co/settings/tokens), create a token
   with the **Read** role, and copy it (it starts with `hf_`).
4. Put it in `.env` and restart:

   ```bash
   HF_TOKEN="hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   ```

Everything except speaker separation and voice profiles works without it.

### Recording from a phone

The browser talks to the STT service **directly**, so the phone needs an address it can reach
and HTTPS — `localhost` is neither. The Tailscale walkthrough, sharing read-only outside your
tailnet, and the WireGuard alternative are all in **[Remote access](remote-access.md)**.

## Operating it

### Running in the background

**Docker** does it already: the compose file marks every service `restart: unless-stopped`, so
they come back with the machine.

**The `voxinq` launcher** registers itself with whatever the OS already uses for this — a Task
Scheduler task on Windows, a launchd agent on macOS, a systemd user service on Linux:

```bash
voxinq autostart on       # `off` and `status` too
```

There is no daemon of Voxinq's own to supervise, and `off` removes exactly what `on` created.

> **A native checkout is for working on the code**, and is run in the foreground with
> `scripts/start` (or `npm run build && npm start`). To have a machine *run* Voxinq, use Docker
> or the launcher. There were Task Scheduler scripts under `scripts\windows\` for it; the
> launcher does the same on three platforms, so removing them left one way to do this rather
> than two that drift apart.

### Backups

**Take one before upgrading, and on a schedule if the meetings matter.**

The whole instance — database, recordings and settings — is **Settings → Data → Export**, which
writes one encrypted `.voxbak` file that **Import** reads back. That is the route for a rebuild
or a move to another machine, and it works the same on every install.

For a scheduled database-only dump on Docker there is no script to install; it is one command,
in whatever your machine already uses to run things nightly:

```bash
docker compose exec -T db pg_dump -U voxinq -Fc voxinq > voxinq-$(date +%Y%m%d).dump
```

Read it back with `docker compose exec -T db pg_restore -U voxinq -d voxinq --clean --if-exists`.

> **A database dump is not the recording.** Restoring from one leaves every meeting present but
> silent: the audio lives in the `recordings` volume, not in PostgreSQL, and without it
> playback, re-transcription, diarization and voiceprint enrolment are all unavailable. For
> anything but "the database broke", export the whole instance instead.

### Moving or rebuilding

State lives in three places, so a complete copy needs all three: **PostgreSQL** (meetings,
transcripts, minutes, series, voice profiles), **the recordings directory** (the WAVs
and the utterance boundaries diarization maps speakers onto), and **`settings.json`** (models,
glossary, API keys).

#### From the app (easiest, and covers all three)

**Settings → Data** exports the lot — every meeting, the recordings, and your settings — as one
password-encrypted `.voxbak` file, and restores one by merging it into whatever is already
there. No shell, no database client, and the same on every platform. Full description:
[Usage → Backup & restore](usage.md#backup--restore).

That is the right answer for moving to another machine, for a copy you keep off the box, and
for rebuilding after a mistake.

Reach for the commands below instead when you want something the button cannot do: an
**unattended nightly** dump, or a database-only copy without the audio.

#### Docker

Each of the three is a named volume, so nothing lives in the directory you installed into —
`docker compose down` and even deleting that directory keeps your data. `docker volume ls`
shows them: `pgdata`, `recordings`, `settings`, plus `hfcache` and `ollama` for model weights
(large, and re-downloadable, so not worth backing up).

Nightly database dump — the host does not need PostgreSQL installed, because `pg_dump` runs
inside the container:

```bash
docker compose exec -T db sh -c "pg_dump -U voxinq -Fc voxinq > /tmp/voxinq.dump"
docker compose cp db:/tmp/voxinq.dump ./voxinq-$(date +%Y%m%d).dump
docker compose exec -T db rm -f /tmp/voxinq.dump
```

> Take the dump **inside** the container rather than piping it out through your shell: a
> `pg_dump ... > file` redirection in PowerShell re-encodes the stream as text and corrupts the
> archive.

Restoring that dump into a fresh stack — start the database alone first, so the web container
does not create an empty schema underneath you:

```bash
docker compose up -d db
docker compose cp voxinq-20260815.dump db:/tmp/r.dump
docker compose exec -T db pg_restore -U voxinq -d voxinq --clean --if-exists --no-owner --no-privileges /tmp/r.dump
docker compose up -d
```

The dump carries Prisma's migration table, so the `prisma migrate deploy` that the web
container runs on start correctly becomes a no-op.

Recordings and settings move with `docker compose cp` in the same way — `stt:/data/recordings`
and `web:/data/settings.json`. If you are restoring settings from a native install, change
`ollamaBaseUrl` to `http://ollama:11434` first: inside a container, a loopback address means
the container itself.

#### Native

**Settings → Data → Export** is the route here too, and the only one that carries the
recordings. A checkout has no bundle script of its own any more: `export-all.ps1` and
`import-all.ps1` did what the screen does, for Windows only, and a second implementation of
"everything this instance is" is a second one to keep correct.

Updating a checkout after a pull is `voxinq setup`, which is also how the launcher upgrades:
dependencies, the database schema and a production build, in that order. Then restart it —
`scripts/start`, or the autostart registration if you made one.

> `redeploy-web.ps1`, `redeploy-all.ps1` and `redeploy.sh` used to do that and restart the
> services behind it. They built a git checkout in place, which is not how any of the install
> routes above run, and each was one platform's own version of the same four commands.

### A server with no way out

Voxinq can run on a machine that cannot reach the internet once it is set up: prepare it online,
use every model once, then close it. Updates are images you carry in. See
[A closed server](closed-network.md).

### Branches & releases

Two branches, with different jobs:

- **`main`** — development. Every PR lands there, and a tag on it is a version. Nothing is
  *deployed* from a branch: Docker hosts pull a published image and package managers install a
  published tarball, both produced by publishing the release.
- **`release`** — **the current stable release**, and what the documentation's download links
  point at. `docker-compose.yml`, `docker-compose.cpu.yml` and `.env.example` are fetched from
  `raw.githubusercontent.com/…/release/…` — nine times across the two READMEs and seven in this
  guide — and the app's own link to this guide uses `blob/release`. It has to mean the release it says it does,
  so **moving it is part of cutting one** (below). It no longer builds anything — that was the
  redeploy scripts, and they are legacy — but a reader downloading a compose file from it is
  not.

**"Stable" is not a separate thing to maintain.** The stable release is the newest full
release: the one GitHub marks *Latest*, the one the `latest` image tag resolves to, and the one
`release` points at — three names for the same commit. There is no `stable` tag and no
long-lived maintenance branch, because a second pointer is a second thing to forget, and this
branch has already been forgotten three times.

**From `v4.0.0` those three name 4.0.** Through the 4.0 betas (`v4.0.0-beta.1` to `-beta.7`,
published pre-releases) they stayed on `v3.9.2`, and so did the tap and the bucket.

**From `v3.8.2` those three agreed again.** Through the 3.x pre-releases they did not, on purpose:
*Latest* and `latest` stayed on `v2.3.2` while `release` followed the newest 3.x tag, so that a
3.x app's own documentation links resolved against 3.x files. `v3.8.2` is the first full 3.x
release, and it is what all three name.

> This was got wrong three times: the branch sat on `v2.3.0` through two releases, and then on
> `v3.0.0` through eight, while the documentation handed people files from it. The first two
> times nothing broke because those files happened not to change in between; by the third,
> `docker-compose.yml` and this page had both moved on. **If it is behind, fast-forward it** —
> it is one command, and it is in the recipe below for a reason.

**Up to `v3.7.0`, a 3.x tag was only a tag.** `v3.0.0` marks where 3.0 ended — the queue, the
rebuilt list, the microphone check — and no image carries it at all, so `VOXINQ_VERSION=v3.0.0`
has nothing to pull. `v3.1.0` to `v3.7.0` *do* have images, built by hand from **Actions →
publish-images** so one instance could run each of them before anybody else did; no release was
published from any of them.

**`v3.8.0` and `v3.8.1` were published pre-releases.** Publishing built and pushed the images for
their own tags and attached the Android APK and the tarball, but moved neither `latest` nor the
Homebrew tap and the Scoop bucket. **`v3.8.2` is the full release** that carries 3.x to everybody
following `latest` — see [Upgrading from 2.x](#upgrading-from-2x).

The **1.x line ended at `v1.5.0`**, which is still published and still installable by pinning
`VOXINQ_VERSION`. It required an NVIDIA GPU; 2.0 does not, which is the reason the major
version changed. The **2.x line ended at `v2.3.2`**, likewise still published. Development
happens on 4.x. The **3.x line ended at `v3.9.2`**; the older lines take fixes only — hotfix one
from a branch off its tag.

#### Upgrading from 3.x

`v4.0.0` moves `latest` from 3.x to 4.0, so an install following `latest` takes it on its next pull.

- **Back up first** all the same: Settings → Data → Export, or the database alone as in
  [Moving or rebuilding](#moving-or-rebuilding). The upgrade runs four migrations, and **all of them
  only add** — a voice and an emotion column on each line, a pinned date on a meeting, and a table
  for feedback. So going back works: pin `VOXINQ_VERSION=v3.9.2` and pull.
- **Nothing to change in `.env` or the compose file.**
- **Extensions are decided once**, the first time 4.0 starts: what this instance shows signs of
  using stays on, and so does speaker separation; what is new in 4.0 starts off. See
  [`extensions.json`](configuration.md#extensionsjson), and switch the rest under
  *Administration → Extensions*.
- **Two things are gone from the screens.** *Archive* was removed: archived meetings are back in
  the list, and Trash and series do what it did. *Tags* are no longer shown or used for search;
  they stay in the database and in backups, so going back to 3.9.2 still has them.
- The Android app updates itself from the server once you are on 4.0 (from beta 3 on); an older app
  shows a link to the APK.

| host runs | upgrade with |
| --- | --- |
| Docker | back up, then `docker compose pull && docker compose up -d` |
| `voxinq` launcher | back up, then `brew upgrade` / `scoop update voxinq`, then `voxinq setup` |

#### Upgrading from 2.x

`v3.8.2` is the release that moves `latest` from 2.x to 3.x, so an install following `latest`
takes it on its next pull. What that involves:

- **Back up first.** The upgrade runs eighteen migrations. All but one only add, but
  `series_per_person` rewrites existing rows: it gives every series an owner. **Going back to 2.x
  afterwards is not supported** — take a backup before pulling: Settings → Data → Export, or
  the database alone as in [Moving or rebuilding](#moving-or-rebuilding).
- **Nothing to change in `.env`.** The migrations run on their own when the new version starts —
  in the web container on Docker, and in `voxinq start` for the launcher. The compose file gained
  three variables, all optional with defaults (`VOXINQ_SIGNUP`, `VOXINQ_KEY_SECRET`,
  `DIA_MIN_PIECE_S`); an older copy of `docker-compose.yml` keeps working, and fetching the new
  one from `release` gives you their comments.
- **Accounts are opt-in.** Until somebody creates one, the app behaves as 2.x did: one shared
  password, or none. The first account takes what is already there and becomes an administrator;
  see [Accounts](usage.md#accounts). Encryption of transcripts and minutes comes with accounts.
- To stay on 2.x instead, pin `VOXINQ_VERSION=v2.3.2`; for the launcher, do not update.

| host runs | upgrade with |
| --- | --- |
| Docker | back up, then `docker compose pull && docker compose up -d` |
| `voxinq` launcher | back up, then `brew upgrade` / `scoop update voxinq`, then `voxinq setup` |

**Cutting a release**

```bash
# on main, with everything for this version merged
npm version 1.1.0 --no-git-tag-version   # commit this via a PR
git tag -a v1.1.0 -m "v1.1.0" && git push origin v1.1.0
# The `^{}` is load-bearing: an annotated tag is a tag object, and a branch must point at a
# commit. Without it the push is rejected with nothing but "failed" to explain why.
git push origin 'v1.1.0^{}:refs/heads/release'   # the docs' download links follow this
```

Then the Android app, which rides the same version: build it signed and attach it, so the release
is the one place a phone can be updated from (`android/README.md` covers the key).

**Name the APK `voxinq-<version>.apk`.** The app's **Update** button downloads exactly
`releases/download/v<version>/voxinq-<version>.apk` (`android/.../Updater.kt`), so an APK attached
as Gradle's `app-release.apk` makes every phone report "HTTP 404". `v4.8.0` and `v4.9.0` went out
that way.

```bash
cd android && ./gradlew assembleRelease && cd ..
cp android/app/build/outputs/apk/release/app-release.apk voxinq-1.1.0.apk
gh release create v1.1.0 --title v1.1.0 --notes-file <file>   voxinq-1.1.0.apk
```

**Publish it — not as a pre-release — or `latest` stays where it is.** A pre-release is the right
shape while a line is not official yet: it still builds and pushes the images for its own tag, and
gives the APK a download address, but it leaves `latest`, the Homebrew tap and the Scoop bucket
alone. That is how 3.x was cut from `v3.8.0` until it shipped, and `gh release create --prerelease`
is how.

Publishing is what builds and pushes the container images, and the only thing that moves
`latest`, so nothing can be deployed from Docker until it has run. The **Publish images**
workflow can also be run by hand for a trial build; that publishes the tag you name and leaves
`latest` alone.

Deploying comes **after** publishing, and depends on how the host runs:

| host runs | deploy with |
| --- | --- |
| Docker | `docker compose pull && docker compose up -d` (set `VOXINQ_VERSION` to pin, or leave it unset to follow `latest`) |
| `voxinq` launcher | `brew upgrade` / `scoop update voxinq`, then `voxinq setup` |
| native checkout | `git pull`, then `voxinq setup` — for working on the code, not for running a machine |

Publishing also builds the release tarball the package managers install from, and — for a full
release, not a prerelease — points the Scoop manifest and Homebrew formula at it and pushes
them to the tap and the bucket. That step used to be manual, and was missed twice running,
which left `scoop install voxinq` serving a prerelease. It needs a `PACKAGING_TOKEN` secret; if
it is missing the job fails loudly rather than leaving the distribution repositories stale.

The workflow then pushes a `packaging-v<version>` branch — **based on `main`, carrying only the
two rendered manifests** — bringing `packaging/` here into line,
and opens a PR for it if the repository allows Actions to — *Settings → Actions → General →
Allow GitHub Actions to create and approve pull requests*, which is off by default. When it is
off the branch is still pushed and the run summary carries a one-click compare link. Either
way this step **cannot fail the release**: by the time it runs the manifests are already live
in the tap and the bucket, and a red release would claim the distribution broke when it did
not.

**Hotfixing** — branch from the tag being fixed, not from `main`, so an unfinished feature
cannot ride along:

```bash
git checkout -b hotfix-x v1.1.0
# fix, then tag the patch from that branch and publish it
git tag -a v1.1.1 -m "v1.1.1" && git push origin v1.1.1
git checkout main && git cherry-pick <fix commit>   # keep main in sync
```

**Rolling back** — nothing to move: name the older tag and pull it.

```bash
VOXINQ_VERSION=v2.3.0 docker compose up -d --pull always
```

A rollback across a migration needs the database considered separately — `prisma migrate deploy`
only rolls forward. Restore from the nightly `pg_dump` if the schema has to go back too. Every
migration so far has been an added nullable column, which is backward compatible on its own.

---

[Docs index](README.md) · Next: [Remote access →](remote-access.md)
