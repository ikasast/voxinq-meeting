# Usage & recipes

## Finding your way round

**The sidebar** is down the left on a wide window, and a drawer from the ☰ at the top on a phone:

- **New meeting** and **Search meetings** at the top.
- Your meetings below them: **Pinned**, **Upcoming** (booked and not recorded yet), the
  **Series** you met in most recently (and any you pinned, above them, from the row's pin or the
  series page), then the rest by day — **Today**, **Yesterday**, **This
  week**, **Earlier**. **All meetings** opens the full list.
- Along the foot, on a tone of its own: **Series**, **Feedback**, **Queue**, **Administration** (for an
  administrator), **Help** and **Settings**, with your account and the version under them.

The ▯ beside the logo folds it to a strip of icons, and ✕ hides it.

**The first screen** offers the three ways to start: **Record now** (one tap, and it is
recording), **Plan a meeting** (a name, an agenda and a time first) and **Audio file** (bring a
recording, or drop one anywhere on the page). Under them are the meetings you had most recently.

**A meeting's page** starts with its details, one row each: **When**, **Participants**,
**Speakers**, **Series**, **Purpose**, and while it can record, **Recording** — the source, and
whether the model is ready. *Models and settings used* folds away what it was transcribed and
written with. Below them are the **Minutes** and **Feedback** tabs, and the **transcript** sits
beside them on a wide window (its tab on the edge folds it away). On a phone, the transcript is a
third tab.

What can be done to the meeting as a whole is along the top beside its title: download, pin,
**Next meeting in this series** under "…", and **Move to Trash**.

**Extensions.** Recording, transcription and minutes are always there. Much of the rest — speaker
separation, series, booking ahead, feedback, asking, translation and more — is an extension, and an
administrator switches each on under **Administration → Extensions**. Off hides its screens and keeps its
data. Sections below say when a feature is one.
## Booking a meeting before it happens

**Plan a meeting** on the first screen, with a **When**, puts a meeting in the diary instead of
recording it now (the **Schedule and reminders** extension). It appears
under **Upcoming** at the top of the list, soonest first, and opens on its own page rather than
the recording screen — because the point of booking it is to settle the title, agenda, series
and participants calmly beforehand, rather than while everyone waits to start.

Five minutes before the meeting the app says so: a bar appears across the top of whatever page is
open, naming the meeting and saying it starts soon, with **Start recording** next to it. Five
minutes is a moment to put the phone on the table and start before anybody talks. It stays until it is dismissed or
until the meeting has something in it — recording is what clears it, so there is nothing to
mark as read. Two hours after its time it stops being mentioned; a reminder for a meeting that
started this morning is not a reminder.

**The bar can also be an ordinary desktop notification**, for when the app is not the window
you are looking at. Press **Notify me on this device** on the bar the first time; the browser
asks, and after that the notification appears outside the app too and clicking it opens the
recording screen. It is asked for on that tap rather than on load, because a prompt nobody
asked for is how a browser decides to stop asking on a site's behalf for good.

> **It cannot reach a closed browser.** There is no push service here, deliberately: that would
> be an outside server holding a channel into a self-hosted app. The notification is produced by
> this app's own code, so something has to be running — a tab, or the installed app in the
> background. With everything closed, nothing arrives. Keep a tab open, or install it
> (the downward-arrow icon in the header — see [Remote access](remote-access.md)), on the machine
> you want to be told on.
>
> **On Android there is one way round this**: the app sets a notice on the phone for five minutes
> before each booked meeting, so nothing has to be open, and its notice has **Record** in it. See
> [the Android app](android-app.md).

From outside your private network the bar appears without **Start recording**: recording needs
the transcription service, which is not reachable from out there.

Nothing else differs: it is an ordinary meeting from the moment anything is said into it.

The date shown is the one it is booked for. Once it has been recorded, the start time is
corrected to when the recording actually began — a meeting booked for Tuesday and recorded on
Wednesday would otherwise read "Tue 14:00 – Wed 15:20".

**The time can be changed** with ✎ beside it on the meeting's page, for as long as the meeting has
not been recorded. The list and the phone's notice follow it. Once it has been recorded the times
come from the recording, and the pencil is gone.

Leave **When** empty and everything behaves as it always has: the meeting is created and
recording starts immediately.

## Record a meeting

1. **Record now** on the first screen. The meeting is made — named by the date, until you name it —
   and its page opens recording. Or open a planned meeting and press record on its page.
2. **Check the microphone** first if there is time: the button on the meeting's page opens the
   mic, draws the level and says whether anything arrived. Worth the ten seconds: a meeting nobody
   recorded cannot be recovered, and a muted headset, an input the laptop switched on its own, or
   another app holding the microphone all look exactly like a working setup until the transcript
   comes back empty. The microphone it opens is **handed to the recording** — no second
   permission prompt, and no chance of recording a different input than the one you tested.
3. **Speak.** Words appear about a second behind you and firm up into the final wording when you
   pause. **Recording** in the details says *Listening* while they do.

   On a machine with no GPU acceleration it reads **Transcribes when the meeting ends** instead,
   and no text appears while you record. That is the design, not a fault: recognition there is
   slower than speech, so the meeting is recorded and transcribed in one pass at the end. See
   [what runs on what](setup.md#what-runs-on-what).

   **If something else is using the GPU, you are asked rather than stopped.** Minutes, separation
   or a re-transcription already running are named, with two answers:

   - **Interrupt and transcribe live** — what was running goes back to the *front* of the
     [queue](#the-queue) with the reason recorded on it, and starts again when the meeting ends.
   - **Record only** — leave it running. The audio is kept and transcribed after the meeting, so
     nothing is lost; what you give up is reading along while you talk. A **recording only**
     badge stays beside the status.

4. **Pause or stop.** While recording, the big button shows two bars: it **pauses**, and pressed
   again it carries on in the same recording. The running time blinks under **Paused** meanwhile.
   **Stop**, the square beside it, ends the meeting and asks how:
   - **End and keep the transcript** — the usual way. Write the minutes later from the meeting
     page, or for several meetings at once from the list.
   - **End and diarize** — speakers are separated first (enrolled voices get their names); write
     the minutes after checking them. With the Speaker separation extension.
   - **End without saving** — for a meeting started by mistake. It goes to Trash, where it can be
     restored for 30 days.

   Tick **Protect the recording** there to keep the audio past seven days. While the recording is
   kept, **Resume recording** on the meeting page records more of an ended meeting.

   When nothing was transcribed during the meeting — on a machine that transcribes at the end, or
   after **Record only** — ending it puts the transcription in the queue. The page can be closed.

**The dock** at the bottom holds what is pressed while recording: the moon to **rest the screen**
(black, with the running time still counting; a touch brings it back), the input level, the
running time, the record button, and **Stop**. *Settings → Appearance* can rest the screen by itself
after a while; phones and the Android app do it after a minute unless told otherwise.

**The recording goes on when you leave the page.** Open another meeting, the settings or the
list, and a bar at the bottom says what is recording, with its time and **Pause**. Closing the tab
does stop a browser recording, and the tab asks first.

**A dropped connection costs nothing.** For a few seconds the status says *Reconnecting*; after
that, **Recording on this device**, and the tries go on, every thirty seconds at most, for as long
as it takes. What is said meanwhile is sent and transcribed once the service is back. The browser
also keeps a copy of the whole recording; if the server ends up missing any of it — a drop longer
than the five minutes the page holds, or the tab closed while the connection was down — a banner at
the top offers to send it as a meeting of its own, named "… (copy from this device)". See also
[when the server cannot be reached](#when-the-server-cannot-be-reached).

Tips:
- Choose the source — **Microphone**, **PC audio** or both — in the **Recording** row; you can
  switch mid-recording. For both, use headphones, or the mic picks up the PC's audio twice.
- **PC audio comes from the browser's share dialog**, and whether its audio is on is the
  browser's choice. In Chrome, a **tab** shares its audio from the start, while the **entire
  screen** needs **Share system audio** ticked by hand. So for a meeting in the browser (Meet,
  Teams on the web) share its tab, and for a meeting app (Zoom, Teams) share the entire screen
  with the box ticked. The page says so just before the dialog, and the dialog opens on whatever
  you shared last time.
- **If the audio did not come**, the recording still starts: with the microphone, or with
  nothing yet. A notice says PC audio is not in the recording, and **Share again** opens the
  dialog without stopping. The same happens if the sharing is stopped from the browser's bar,
  or if PC audio has been silent for a minute, which usually means the wrong window or tab.
  While it records, the row shows the microphone and PC audio levels apart, and **Change what is
  shared** switches to another window or tab at any time.
- **If nobody has spoken for 20 minutes**, the page asks whether the meeting is over, with
  **End the meeting…** and **Still going**. When the page is in the background, the question also
  comes as a notification, if notifications are allowed. Elsewhere in the app, the recording bar
  says **Nobody speaking**.
- On a phone in a browser, keep the screen on: some phones stop the microphone when it sleeps,
  which is why the page keeps it awake while recording. The Android app does not have this limit.

### Recording with the Android app

Everything above about keeping the screen on is the browser's limit, and **the Android app does
not have it**. The recording screen is the same page; what changes is that pressing record hands
the recording to the app, which holds the microphone in a service of its own. So:

- **Turn the screen off, or switch to another app** — the recording carries on. A notification
  shows the running time, and its **Stop and end** ends the meeting without opening anything.
- **Losing the network costs nothing.** Audio is written to the phone before it is sent, and sent
  when the connection comes back — an outage of twenty minutes included. If the system kills the
  app mid-meeting, what it had recorded is sent the next time the app is opened.
- **No server at all is not the end either.** When the server cannot be reached, the app offers
  **Record on this phone**, and sends the recording once the server answers, as a meeting dated
  when it was recorded. Tailscale switched off on the phone is said as that, with a way to open it.
- **The widget** on the home screen — four cells or two — starts **Record now** or **New meeting**
  in a tap, and falls back to recording on the phone when the server does not answer.
- **Display size**, under *Settings → Appearance* in the app, draws the pages at 100%, 115% (the
  default) or 130%: text, icons and spacing together.
- **The lock**, offered once and off until you accept, asks for the phone's fingerprint, face or
  screen lock when the app is opened — not again for 5 minutes after leaving it, or a time you
  choose. Starting a recording from a notification, the widget or a watch is not behind it. An
  administrator can require it for every phone under *Administration → Security*
  ([details](../android/README.md#the-lock)).
- The microphone check, the microphone's handling and the level meter are the page's own and behave as they do in
  a browser. The page reloads the transcript when you come back to it, rather than having missed
  anything while it was hidden.

The app also puts a notice on the phone at a booked meeting's time and takes recordings shared
from other apps — both below. Installing and updating it: [Voxinq for Android](../android/README.md).

### Recording an online meeting you are attending on a phone

"PC audio" does not appear on a phone, and cannot: `getDisplayMedia` is implemented by no
mobile browser at all — not Chrome for Android, Safari, Samsung Internet or Firefox — so there
is no way for a web page to reach the audio another app is playing. **The Android app does not add
one either**, deliberately: what Android would let it capture is media, never a call
([why](android-app.md#not-capturing-what-the-phone-plays)).

What works instead is the speakerphone: put the call on speakerphone, and record with
**Microphone**. Nothing needs changing first.

That is because of how the microphone is recorded. The browser's echo cancellation exists to
remove sound coming from this device's own speaker from the microphone signal — which on a
speakerphone call is precisely the other person's voice. Recording with it on would capture your
half of the conversation and quietly delete the rest, so it is off, and the captured level is
raised four-fold, which is what lets a voice from across a table be heard at all. Until 4.0
this was a setting, "Room" mic mode, and forgetting it lost the other half of the call.

Quality is lower than capturing the audio directly, since it has been through a speaker and a
microphone, but it transcribes well enough to be useful. It is also the only way, and not just
for a web page: even a native Android app cannot capture call audio. Android's playback capture
leaves out voice communication, which is what phone calls and apps like Zoom, Teams and Meet
play as. On iOS, capturing another app's audio at all would need ReplayKit and a paid developer
account.

### Getting ready for the questions after a talk

*The **Questions** extension.*

Minutes start when the recording ends, which is too late for the questions at the end of a talk.
**Questions**, on the meeting's page, keeps a list of questions and a short summary up to date
while the recording runs. They stay in a column of their own, beside what is being said; on a phone
they are a tab. Once there are minutes, they are a tab beside the minutes.

- **Switch it on** with the switch next to **Questions**, before you start or at any point during
  the recording. It stays off otherwise, so a regular meeting does not use the GPU for it.
- **It updates every 5 minutes** while there is something new, and **Update now** does it at once.
  It runs on the server, so it carries on with a phone's screen off. Open the page when you want it.
- **An answered question** moves down, greyed and struck through, with the time it was answered.
  Click it for **Show the line**, which goes to it, and **Keep it**, which brings the question back
  if the model was wrong. A kept question is not judged again.
- **Add your own question** and it is followed the same way.
- **A talk in English** gets each question in English too, marked `EN`: click the question to see
  it. A question of your own gets its English at the next update.
- **From outside your private network** the questions can be read, and they follow the recording
  as it goes, but there is no switch, no **Update now**, and nothing to add, remove or keep. They
  appear once the person recording has switched preparing on.

Each update reads only what is new, so a long talk costs the same per update as a short one. If
you switch it on late, the first update reads the newest part and says how much it left out.

It needs live transcription, so on a machine that transcribes after the meeting it has nothing to
read until then. On one 8 GB card, choose a small model under *Settings → LLM → Model for preparing
questions*: `gemma4:e4b` wrote in about 37 seconds beside Whisper, and recognition kept up. If the
model does not fit beside the recording, the panel says it is waiting for room on the GPU, and the
update runs when the recording ends. Recognition comes first: when it is close to falling behind,
that update is skipped.

The summary and the questions are encrypted like the minutes, and stay on the meeting. They are
not part of a backup yet.

## Summarize an existing recording (no live capture)

Press **Audio file** on the first screen, or drop an audio file (`wav`/`mp3`/`m4a`/…) anywhere on
the page. The meeting is dated when the file was recorded, not when it was uploaded. Voxinq creates the meeting,
sends the file to your server and opens it. The recognition and then the minutes
run there as [queued jobs](#the-queue), one after the other, so once the upload has finished you
can close the tab; the meeting page shows where they have got to.

**On Android, share it to the app instead.** A recording made by a voice recorder app, or one
somebody sent in a chat, goes to Voxinq from the share sheet: the app asks once, sends the file,
and the recognition runs on your server as a queued job — so the phone can be pocketed while it
happens, and the notification it leaves opens the finished meeting. Minutes are not written
automatically there; the list's **Write them all** does a day of them at once (see
[the Android app](android-app.md)).

## Recurring series

*The **Series** extension.*

Put a meeting in a **series** with the ✎ on its **Series** row — type a name, or pick one of yours.
Meetings in the same series share context: when the minutes are written, **the previous meeting's
minutes are given to the LLM as reference**, so "continuing from last time" is read correctly, and
the series' background, members and glossary come along. **Next meeting in this series**, under
"…" on a meeting, opens a new one with the series filled in. Leave the row empty to take a meeting
out of its series; a series named this way disappears when its last meeting goes.

**A series is its owner's.** Two people who both name a series 定例 have two series, each with its
own background, members and history; neither sees the other's.

To set one up before its first meeting — its shared background and regular members first — use
**New series** on the Series page. It opens straight into the series' editor. A series made there
stays when it has no meetings in it, and can be deleted while it has none; one with meetings filed
under it, trashed ones included, cannot be.

**In the sidebar** the seven series you met in most recently are listed, each opening to its
latest three meetings; the series holding the page on screen opens by itself, and folds when you
fold it. **All series →** is under them when there are more.

**The series page** — from the sidebar, or the link on a meeting's Series row — is a timeline of
every meeting with the overview of its minutes, plus **per-series defaults**: a minutes format and a
transcription glossary that override the global Settings for this series only.

## Participants

The **Participants** row holds who was there: those who spoke, and under them *Did not speak: …*
for the rest. It is worth filling in, because two things hang off it and neither is obvious:

- **The tick beside each name in its editor is "speaks", not "attended".** The number of ticked
  names is what diarization is told to look for, and the speaker *count* is the thing it is
  worst at guessing on its own. Someone who sat through the meeting without saying anything
  should be listed and unticked — they stay in the record, and the diarizer stops looking for
  a voice that is not there.
- **A name that matches an enrolled voice profile becomes a candidate for automatic naming, and
  a name that is absent stops being one.** Without a participant list every profile is a
  candidate, so a cluster can be handed the name of someone who was not in the room.

Enrolled profiles appear as buttons — `+ 田中` — and **touching one adds it**; any other name
is typed into the box. Someone who has never been enrolled still counts toward the speaker
count.

Getting a tick wrong is recoverable — **Diarize** can be re-run, and **How many** in the Speaker
separation panel overrides the count for one run. Under-counting is the direction that hurts:
telling it to find two voices when three people spoke merges two of them.

## Speaker diarization

*The **Speaker separation** extension.*

The people icon in the transcript's toolbar opens **Speaker separation**: **How many** voices to look
for (the participants who speak, unless you say otherwise), then **Separate**. It runs in the queue;
then **Name them** — or the ✎ on the meeting's **Speakers** row. Regenerate the minutes to use the
names.

It reads the saved recording, so **the button is there only while the recording is** — once the
WAV has expired there is nothing left to separate, and speakers can only be set per line.
Re-transcribe disappears at the same moment, for the same reason.

**A line that two people spoke in is divided between them.** Lines are cut where the room goes
quiet, not where the speaker changes, so a quick exchange — a question and the "yes" that answers
it — often lands in one line. Diarization uses the time of each word to find where the voice
changed, and gives each person their own part; the pieces stay in place, in the order they were
spoken. On a measured meeting that took the share of lines with the right speaker from 80% to 96%.

- **Undo split**, beside **Diarize**, puts every divided line back together as it was. It appears
  once something has been divided, and not before.
- A line you have **edited** is never divided: the recogniser's words no longer match what is there,
  and rewriting it from them would throw your edit away.
- It needs the word times, which **faster-whisper** records (an NVIDIA GPU) and whisper.cpp and the
  remote endpoints do not. Recognised there, lines stay whole and each goes to whoever spoke most
  of it, as before. So do meetings recorded before 3.8.0.
- A divided line loses its translation; the parts are new lines, and nothing translates them after
  the fact.

## Voice profiles (auto-name recurring speakers)

Two ways to enroll a voiceprint; afterwards **diarization automatically names any speaker
whose voice matches an enrolled profile** (manual names are never overwritten):

1. **Guided recording (best for yourself):** Settings → **Speakers** → enter a name, read
   the displayed passage for ~20–30 s, and save. The profile list (with delete) lives there too.
2. **From a diarized meeting (for other participants):** diarize, name the speakers, then
   press **Save voice profiles** below the speaker-name editor. Needs the meeting's
   **recording (WAV) to still exist** — voiceprints are computed from audio.

**Enrolling the same person again adds to their profile rather than replacing it.** The
stored voiceprint is the average of every recording they were enrolled from, so more
samples — different rooms, microphones, moods — make matching steadier, and one poor
recording cannot undo a good profile. Settings shows `×N` once a profile holds more than one
recording. To start over, delete the profile and enroll again.

The match threshold is `voiceprintThreshold` in `settings.json` (default 0.5 — raise it if
wrong names appear).

## Re-transcribe

**Re-transcribe** — its own row below the speaker names, which opens where it is — re-runs
recognition over the saved recording. Pick a larger model like `large-v3` for accuracy. This
replaces the whole transcript, so re-run diarization afterwards.

> Requires the recording to still exist (WAVs auto-delete after 7 days unless protected).

**Recognition can be done elsewhere, and the choice is per run.** *Settings → Transcription*
holds a list of saved endpoints beside this machine, and the picker here offers all of them —
so a meeting can go to a hosted model once without changing what anything else uses. Two kinds
are understood: anything speaking `/v1/audio/transcriptions` (Groq, OpenAI, or **a whisper
server of your own on another machine**), and Google's own API, which does not.

It is for a host with no NVIDIA card and no Apple silicon, where recognising an hour takes
about three; a hosted model returns it in minutes. It applies to this pass and to the
after-the-meeting one, never to live recognition, which has to stream. Long recordings are
split at a silent moment because these endpoints cap the upload.

For Gemini, use **`gemini-3.5-transcribe`**: a general model such as `gemini-3.5-flash` answers
with prose and no word timings at all, which arrives as one unbroken utterance and leaves
speaker separation with a single line to attribute. Voxinq says so when that happens rather
than leaving you to work it out.

Sending a recording off this machine is named where it is chosen — in the confirmation, and as
the host under each endpoint in Settings. See
[configuration](configuration.md#recognising-speech-somewhere-else).

**Expect different wording even with the same model.** Recognition is not reproducible: on a
12-minute meeting, two runs over identical audio differed in about 15% of characters. That is
by design — a segment Whisper is unsure about is re-decoded with sampling, which is how it
escapes repetition loops — but it means re-transcribing is not a way to get the same transcript
back, and a passage that came out right last time may not this time. If one line is wrong, edit
it; re-transcribing rerolls the whole meeting. See
[design notes](design-decisions.md#transcription-is-not-reproducible-and-the-cause-is-the-temperature-fallback).

## Minutes later, for a day of meetings at once

Recording and writing up are one action here and two in practice: at a conference you record
all day and the minutes wait for the evening. So a meeting that was recorded and has no minutes
says **No minutes** on its card, rather than "0 sets of minutes" in grey — and above the list,
a bar offers to write all of them.

It works on **what the list is showing**, so the filters are the selection: a series, a day
from the calendar, a search. Open it to uncheck any you do not want, then send them. They go
into the queue and run one at a time, as everything that needs the GPU does; the cards say
*Generating minutes…* while they wait their turn.

**Format, detail and model…** under the list chooses those three for this batch alone, as
**Regenerate** does for one meeting — a conference day written up as lecture notes by a cloud
model, say, without making either the default. Left closed, each meeting is written as it
would be on its own, its series' format included.

A meeting already generating or already waiting is left out rather than queued twice, and so
is one with nothing recorded. A meeting whose last attempt failed is offered again.

## Regenerate minutes

The **Regenerate** button opens a small panel to pick a **provider** and a **format** for that
one run — handy to try a bigger model on a specific meeting, or to write a
talk up as a lecture rather than as a meeting, without changing your defaults. Formats are
saved in *Settings → Minutes*; a series with its own format keeps using that unless one is
chosen here. Past versions are kept; switch between them with the version selector.

## The queue

**Queue** in the navigation lists the work that needs the GPU, in the order it will get it:
minutes, diarization and re-transcription. Each row says what it is, which meeting it belongs
to, roughly how much video memory it expects to occupy, and — for the one running — how long it
has been going.

You do not have to wait for the card to be free before asking for something. Press the button;
it joins the queue and runs in turn. **Closing the tab does not abandon it** — the work runs on
the server, not in the browser.

- **↑ / ↓** move a waiting job up or down. The running one has no position and cannot be moved.
- **Stop** ends the running job; **Remove** takes a waiting one out. Neither goes back in the
  queue — ask again when you want it. A meeting whose minutes are stopped says so and counts as
  having none again, so **Write them all** offers it next time.
- Stopping a **re-transcription** removes it from the queue, but the recognition pass already
  running on the transcription service finishes anyway (there is no way to stop one); its
  result is discarded. Voxinq says so rather than letting it look instant.
- **off-GPU** in a row means the work happens somewhere else — recognition sent to an endpoint,
  minutes written by a cloud model. It costs no video memory here and never waits for the card,
  so it can run beside anything. Minutes are still written **one meeting at a time**, wherever
  the model is.

How many run at once depends on what they expect to need and what the card has, not on a count.
See [`vramBudgetMb`](configuration.md#settingsjson) for the budget and how it is worked out.

A live recording holds the card too, and appears in the queue while it lasts — which is what
stops a five-gigabyte job starting underneath a meeting in progress.

**History**, below the queue, is what already ran — for the question "why was that one slow".
Each job is one line — what it was, the meeting, when it finished — and tapping it opens the
meeting's length, how long the work waited and took, and what it ran on:

- **Minutes:** the model; **how much of it Ollama held on the GPU**, measured when the job ended
  (shown as *GPU 84% / CPU 16%* when part of it ran on the CPU, which is almost always why a set
  of minutes took twenty minutes instead of two); tokens in and out, and tokens per second; the
  model's load time; and *N passes* when a long meeting was condensed before it was written.
- **Speaker separation:** the backend (pyannote or sherpa-onnx), GPU or CPU, the speakers found,
  and how many lines were divided between two speakers.
- **Re-transcription:** the model, and the endpoint when it ran somewhere else.

A failed row shows why. You see your own history; an administrator sees the whole machine's,
with other people's rows as the queue shows them — a kind of work, a person and the figures,
never which meeting or what went wrong with it. Jobs from before this was recorded show only
their times.

**On a server with accounts, the queue is everybody's**, and it is the one place that is. There
is one card, and "why has mine not started" cannot be answered by a list with other people's work
missing from it. So somebody else's row shows **whose it is** — their picture and display name —
and **what kind of work** it is, and nothing about the meeting: no title, no link, and the row
does not open. Your own rows are unchanged. An administrator can reorder and stop other people's
work, on the same terms: enough to unblock the machine, not enough to learn what is on it.

## Play back the recording

While the meeting's WAV still exists, a player sits above the transcript. Each utterance shows
its elapsed time within the recording — **click the timestamp to jump the audio there**. Use it
to check what was actually said before correcting a line, or to settle what a decision was.

> Recordings auto-delete after 7 days unless protected; once the WAV is gone the player and the
> timestamps go with it (the text stays).

## Edit minutes / transcript

- Edit minutes text inline (pencil icon) — useful to fix an LLM slip before sharing.
- Reassign a speaker per line, or rename speakers globally.
- **Edit an utterance** with the pencil on its row: fix a misheard name or term so the minutes
  are built from the right words, without re-transcribing the meeting. Enter saves,
  Shift+Enter adds a line, Esc cancels. Rewording is safe for diarization — only deleting
  changes positions.
- **Delete a single utterance** with the 🗑 on its row (hover on desktop, always visible on
  touch). Use it for hallucinations and mic glitches so they cannot reach the minutes; the
  audio itself is kept. The recording's matching utterance boundary is removed at the same
  time, because diarization maps speakers onto utterances by position — if the two could not
  be kept in step, the UI says to re-run **Diarize** before trusting speaker names.
- **Delete many lines at once** with **Choose lines to delete** in the transcript's **…** menu.
  Click lines to choose them, or Shift-click to choose a run; **Choose to the end** takes
  everything from the first chosen line. The bar at the bottom deletes them in one go. This is
  for the hour after a meeting nobody ended: the recording stays, and the recording's utterance
  list loses the same lines, so speaker separation stays in step.
- **Trim the recording…**, in the same menu (and the scissors on the recording row), keeps only
  the part of the audio you choose and deletes the lines outside it. When a recording ran on for
  more than ten minutes after its last line, the transcript says so once, with **Trim it to
  there**, which opens the trim with its end a minute after the last line.

## Fixing a word misheard throughout

The **A✓** in the transcript's toolbar fixes how something is written, everywhere at once — a
product name heard as "ボクシンク" in forty places rather than Voxinq. There are two ways to find the
lines:

- **Find** and **Replace with** — type the term and what it should be. Matching ignores case
  unless **Match case** is ticked, and the term is plain text, never a pattern.
- **Suggest from the glossary** (the **Suggest corrections** extension) — the LLM looks for
  glossary terms that were misheard, usually written as katakana, using the glossary under
  *Settings → Transcription* and the meeting's series.

Either way ends in one list: each line as it would read, what goes struck through and what comes in
marked, all ticked to begin with. Untick what should stay and fix the rest at once. **Nothing is
written until then.**

- A replacement that would **empty** a line is skipped rather than turned into a deletion; deleting
  stays a deliberate act (the 🗑 on the line).
- Suggestions that reword a line, change its length substantially, or quote it inaccurately are
  discarded before you see them, so the model cannot quietly rewrite what was said.
- The glossary route is **the only way a glossary reaches kotoba-whisper**, which ignores it during
  recognition. It uses the GPU, so it waits while minutes are being written.

> **The model matters here.** Measured on a small Japanese sample: `qwen3:8b` (the default) found
> every planted term with no false positives, while `qwen2.5:7b-instruct` found none at all. If you
> get no suggestions on a transcript you know contains misheard terms, try a larger model.

## Ask the minutes

*The **Ask about meetings** extension.*

The round button at the bottom right of a series' page or a meeting's opens a small chat. On a
series, questions like “前回までのTODOを教えて” are answered from the minutes of every meeting in it,
so the answer names the meeting and date each item came from. **The questions and answers are
kept**, on the meeting (or the series) they were asked on, for you alone: the chat opens on them,
filed by day, and **Clear the history** removes them. They are encrypted like the minutes, and go
with the meeting when it is deleted.

- A meeting is asked on its own page; a one-off is a series of one.
- Answers are grounded in the minutes only: the model is told to say when something is not
  recorded rather than fill the gap. The footer states what it could see — how many meetings,
  how many older ones were left out for length, how many have no minutes yet.
- Answering uses the GPU, so it is refused while minutes are generating.
- **The answer appears as it is written**, from the first words once the material is read.
- The model answers without reasoning first, and briefly: a question here is a lookup in the
  material, and a reasoning model spent most of a minute before a two-line answer. A follow-up
  question about the same meeting reuses what the model already read, so it starts at once.

### Asking one meeting's own words

On a single meeting that has both, the chat offers **From both** (the default), **From the
minutes** and **From the transcript**. The minutes are the reviewed version and the dense one;
the transcript is what was actually said — a phrase, a name, an aside that never made the
minutes. **From both** reads this meeting's words and the minutes around it (the series', when
it is in one), with the transcript first in the budget and the oldest minutes left out when they
do not fit.

- It is **one meeting at a time**. An hour of Japanese is ten to thirteen thousand tokens
  against a local budget of about twenty-four thousand, so a whole series of transcripts does
  not fit. A series is asked of its minutes.
- A meeting **too long to read at once** is condensed first — the same pass the minutes use, so
  the far half of a long meeting is answered from rather than dropped. The footer says when
  that happened.
- A meeting that is **recorded but not written up yet** can be asked too, reading the
  transcript. That is the state a day of back-to-back meetings leaves behind, and usually when
  the question is about what was said.

## Translation

*The **Translation** extension.*

With **Japanese translation** on (*Settings → Transcription*), each **non-Japanese** line gets a Japanese
translation under it, live during the meeting and on the saved transcript. Japanese speech is left
alone, and **minutes are still written from the original words** — the transcript stays the record
of what was actually said. **Show translations** appears on a meeting once it has any.

Translation runs on the CPU, so it does not compete with transcription for the GPU. It downloads a
~1.2 GB model (M2M100 1.2B, MIT licence) to the STT host on first use, which is why it is off by
default.

## How a line sounded

*The **Voice cues** and **Emotion** extensions.*

- **Voice cues** mark the lines said louder or quieter, higher or lower, faster or slower than the
  speaker usually was — measured against that speaker, not against everyone, so a loud person
  being loud is not news. A small mark after the line says which.
- **Emotion** judges from the voice alone whether a line sounded joyful, angry or sad, and marks
  the ones it is confident about (80% by default, *Settings → Speakers*). Over the transcript, a
  strip shows the meeting's mood minute by minute; press it to play from there. It needs the NVIDIA
  build and two models' terms accepted on Hugging Face ([configuration](configuration.md)).

Both are how a line *sounded*, not what anybody felt, and neither reaches the minutes.

## Meeting feedback

*The **Meeting feedback** extension.*

The **Feedback** tab beside the minutes writes feedback for the meeting's **facilitator** or for
**one participant**, chosen by name — so the speakers need names first. It runs in the queue like
the minutes, and gives:

- a **score out of 100**: each criterion scored 1–5 and weighted by its importance;
- **what went well** and **what would have helped**, each point linked to the lines it rests on;
- the counted facts beside it: share of the talking, questions asked, the longest turn.

**Feedback** at the foot of the sidebar opens the history: averages and trends **by person**, and
averages **by series** with the criterion that has the most room to grow.

What a good meeting looks like is yours to say: *Settings → Feedback* holds the criteria for each
role, each one **Critical**, **Important** or **Normal** — counting three, two or one times. Feedback
is stored with the meeting, encrypted like the minutes, and only its owner sees it.

## The list, and finding a meeting in it

Under **Upcoming**, meetings are grouped by how long ago they happened — **This week**, **Over
a week ago**, **Over a month ago** — so "was that recent?" is answered without reading dates.
They are ordered by when the meeting happened rather than when its row was made, which is what
puts a meeting booked last month and recorded yesterday under yesterday.

**Trash** sits above the list, not below it. Reaching what you have put away should not mean
scrolling past everything you have not. On a phone the dates are short — "Oct 16, 14:58" — so a
meeting's name has room.

### The calendar

A month sits above the list. Each day carries a dot per meeting, **three at most** — past that
a row is a smear, and the exact number is one click away. Today is outlined; the day you pick
is filled.

- **Pick a day** and the list is that day. **Pick it again** to clear it — the same cell is
  both directions, so a mis-click does not send you hunting for a way out.
- **‹ ›** step through months; **Today** returns. The dots come from the month you are looking
  at, not from the list below it, so an empty January really is an empty January.
- **+ Add a meeting on this day** is always there, on every day you pick — a day that already
  has three meetings is exactly when a fourth gets booked. It opens *New meeting* with **When**
  filled in, so the meeting is booked rather than recorded now.
- It hides during a search or a series filter. Both already answer "when" in their own terms.

### Search

**Search meetings** at the top of the sidebar matches titles, transcripts and minutes; results show
a snippet and where it matched. A search and a series combine.

## Swipe actions (phones)

On a touch device, **swipe a row in the meeting list left** to move it to Trash; it asks first. A
swipe acts on one meeting, and vertical scrolling is unaffected. (Swiping right archived, until
archiving was removed in 4.0: what it did is what Trash and the series do now.)

## Trash

Delete moves a meeting to **Trash** (30-day restore). Permanent delete from Trash removes the
transcript, minutes, and recording for good.

## When the server cannot be reached

The server is down, or the tailnet is. A meeting can still be recorded, and sent once it is back:

- **The Android app** offers **Record on this phone**, and sends it as soon as the server answers.
  A notice before a booked meeting says so when the server has been out of reach for half an hour.
- **A browser that has opened Voxinq before over https** shows a page that can **record in this
  browser** instead of an error, and the banner sends it next time.
- **Otherwise**, record with the device's own recorder and drop the file onto Voxinq later.

If the server answers but its database does not, pages say so, with the same way to record. Details
are in [Troubleshooting](troubleshooting.md#the-server-cannot-be-reached--and-a-meeting-is-starting).

## Settings that belong to this device

Some settings are per device, kept in the browser rather than on your account, because a phone in a
pocket and a laptop on the table want different answers. All are under *Settings → Appearance*:

- **Theme** — light, dark, or the system's.
- **Turn the screen off** while recording — after 30 seconds to 10 minutes, or never.
- **Notifications** for booked meetings, on this device.
- **Display size**, in the Android app only — 100%, 115% or 130%.
- **Lock the app** and how long an unlock lasts, in the Android app only.

## Share / export

The meeting's ⬇ button (top right) bundles the parts of a meeting: minutes, transcript, a
metadata sheet, the recording. Tick what you want; several parts arrive as a zip.

The **minutes' own ⬇**, in the toolbar on the Minutes card, downloads that one document in
whichever format you need it — Markdown for another tool, and for minutes that have to be filed
or sent to someone rather than read in the app:

- **Word (`.docx`)** — headings, bullets, numbered lists and bold come across as real Word
  formatting, not as Markdown characters. No font is embedded, so Word uses the reader's own —
  Japanese included.
- **PDF (print)** — opens a print view; choose **Save as PDF** as the destination.

> Why PDF goes through your browser rather than being generated on the server: a PDF has to
> carry its own fonts, and a Japanese face is 5.4 MB that this project deliberately does not
> ship (see [Design decisions](design-decisions.md)). Your browser already has the fonts and a
> PDF writer, so it produces better Japanese output than we could.

## Accounts

Until somebody creates one, this app is what it always was: one shared password, or none, and
everything on the machine visible to whoever can reach it. Nothing changes until you decide it
should.

**Creating the first account** (`/setup`, linked from the login page) switches the server over.
That account is an administrator, everything already recorded becomes theirs, and `APP_PASSWORD`
stops being a way in.

From then on there are two ways to be somebody:

- **Your email address and a password** — what you type from outside the tailnet.
- **Your tailnet login** — inside the tailnet you are already identified, so you are not asked
  again. An identity nobody has seen becomes an account the first time it appears.

The two meet: a tailnet login *is* an email address, so an account made that way already has one
and can sign in from outside the moment it has a password. Set one under **your name →
Account**, and while you are there give yourself a display name and a picture — they are what
other people see beside your work in the queue.

**Nothing is ever sent to that address.** This server has no way to send mail and does not want
one; the address is how you say which account is yours, not a channel. That is also why a typo in
it is not a disaster — an administrator's reset link still works, and the Account screen can fix
it.

Accounts also keep a short **username** — `sam`, or `sam2` if `sam` was taken. You never type it:
it is the handle your picture is served under and the name shown if you set no display name.

### What is yours

Your meetings, transcripts, minutes, recordings, voiceprints and queue are yours. Nobody else
sees them, including an administrator — opening somebody else's meeting is a *not found*, not a
refusal, because whether it exists is not something to tell you either.

The queue is the exception, and deliberately: it lists **everybody's** work, because one GPU is
shared and "why has mine not started" cannot be answered by a list with the reason missing. For
anybody else's row you see who it belongs to and what kind of work it is — never which meeting.

### If you administer this server

**Administration → People** (at the foot of the sidebar, and in your account menu) is where accounts are made, disabled and made
administrators. It shows how many meetings each person has, which says the disk is filling up
and nothing about what filled it.

- **Accounts are disabled, never deleted.** An account holds meetings, and deleting one would
  either destroy them or hand them to somebody who was never in the room. Disabling ends their
  sessions immediately and is reversible.
- **You cannot set somebody's password.** You issue a one-time link, valid for fifteen minutes,
  and hand it over. An administrator who could set passwords could read the minutes of anybody
  who never noticed.
- The last administrator cannot be demoted or disabled, and nobody can disable themselves.
- You can reorder and stop anybody's queue rows. You still cannot see what they are about.

`VOXINQ_SIGNUP=closed` stops the server making accounts at all — see
[configuration](configuration.md#env).

## Encryption

Once an account has a password it has a key, and what was said in its meetings is encrypted with
it. What describes a meeting is not: the list, the calendar and the search bar are made of it.
An account an administrator creates gets its key the first time its owner signs in, and that is
when its recovery code is shown.

### What is encrypted, and what is not

| | |
| --- | --- |
| **Encrypted** with the account's key | the transcript's lines and their translations; the minutes; meeting feedback; questions asked about a meeting and their answers; the summary and questions written during a talk |
| **Not encrypted**, in the database | titles and dates; purpose and agenda; participants, series members and the names given to speakers; series names, backgrounds, glossaries and minutes formats; voiceprints; the queue |
| **Not encrypted**, on the transcription service's disk | **the recording itself**, and what is worked out from it (where each line sits, speaker separation, voice cues, emotion) |
| **Not encrypted**, on the server | `settings.json`, which holds API keys |
| **Encrypted with a password of its own** | a backup file (`.voxbak`) — see [Backup & restore](#backup--restore) |

**Nothing is encrypted** on an instance without accounts, or for an account with no password —
one that has only ever been used from inside the tailnet. Setting a password gives it a key, and
what it already has is encrypted then.

**The recording is not encrypted, but it is only handed to its owner.** The transcription service
answers nothing but the web app's signed requests, and the web app plays a recording only to the
meeting's owner ([`STT_SECRET`](configuration.md)). On an instance where the service has no
secret, Administration says so — and until it does, any device in the tailnet that knows a
meeting's ID can fetch its audio from the service directly.

**Your recovery code is shown once.** It is the only way back into your meetings if you forget
your password, and it is not stored anywhere — an administrator can send you a link to set a new
password, and without the code that new password opens an account whose old meetings cannot be
read. Put it in a password manager. On paper is fine too; the characters avoid anything that can
be misread.

Resetting a password asks for it. Give it and everything is kept. Say *"I do not have it"* and
you are told, in those words, what you are about to lose before anything happens.

### What this protects

A stolen disk, a database dump, a backup file, and an administrator reading rows.

### What it does not

Somebody who controls the running server. Your key is open while you are signed in and while you
have work in the queue — minutes are written after the meeting, often after you have closed the
browser, and that work needs to be able to read the meeting.

**Signing out closes it**, immediately, and that is the control: on a machine you are leaving,
signing out is what makes your meetings unreadable again rather than merely hidden. A key with
nobody signed in and nothing queued is forgotten after fifteen minutes.

Inside the tailnet you are identified without typing anything, and an identity header carries no
secret — so the first time you open a locked archive there, the app says **Your meetings are
locked** and asks for your password once. That is the moment the key is handed over; it is not
asking who you are, which it already knows.

Set `VOXINQ_KEY_SECRET` so that a stolen database on its own is not enough; see
[configuration](configuration.md#env).

### Searching encrypted meetings

Search works as it always did, and finds the same things. Underneath, an encrypted meeting is
found through an index of keyed hashes rather than by reading it — the server matches without
holding the words, then decrypts the handful of candidates to produce the snippet.

Two things follow. **A recording in progress is not searchable until it ends**, because the
index is written when the meeting is. And a single-character query cannot use the index, so it
falls back to matching titles.

The index is not free: somebody with the database can see how many distinct two-character
sequences a meeting holds and which meetings share them. Not the words, and not reversible
without the key — but not nothing, and the reason search is possible at all.

## Storage and how long things are kept

**Storage** (*Settings → Data*, or the account menu) shows the room the recordings, transcripts
and minutes take, and lists every recording, largest first. Each one can be **protected** from
the automatic deletion, let go again, or **deleted** now — one from its row, or several at once
after ticking them. Deleting takes the audio only: the transcript and the minutes stay, and what
goes is playing it back and doing the recognition or the speakers again.

Under *Administration → This machine* an administrator chooses how long an unprotected recording is kept (7,
30, 90 or 365 days, or until deleted by hand) and how long a meeting stays in the trash (7, 30 or
90 days). Until somebody chooses, recordings follow the transcription service's own period
([configuration](configuration.md#retention)).

## Backup & restore

**Settings → Data** exports your meetings, transcripts, minutes, series, voice profiles,
your settings, and optionally the audio — as a single encrypted `.voxbak` file.

**On a server with accounts it holds yours and nobody else's**, administrator included. That is
encryption doing what it says rather than a restriction: nobody can put transcripts they cannot
read into a file. Everyone takes their own backup, and a database dump is still how you copy the
whole machine — though a dump of encrypted meetings restores only for the people whose keys go
with it.

The file is encrypted with a password you choose there. That is not decoration: the export
contains every transcript and your API keys in the clear, and it is meant to be copied to
another machine or a drive, where this server's login no longer protects it. **There is no way
to recover the password** — nothing on the server can open the file either.

Restoring is a **merge**. Meetings the instance does not already have are added; existing
meetings, series and voice profiles are left exactly as they are. So it is safe to run
against a live install, and running the same file twice does nothing the second time. Settings
are only replaced if you tick the box.

Use it to move an instance to a new machine, or as a backup that — unlike a database dump —
also carries the audio, without which a restored meeting cannot be played, re-transcribed or
diarized.

> Both export and restore are refused for anyone reaching the app from outside your private
> network, even with the password: the file is everything the person asking for it can read.

For an unattended nightly database dump alongside this, see
[Setup → Moving or rebuilding an instance](setup.md#moving-or-rebuilding).

---

[Docs index](README.md) · [← LLM providers](llm-providers.md) · Next: [Architecture →](architecture.md)
