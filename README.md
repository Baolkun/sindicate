# Sindicate

A Mac app that shows your Claude Code sessions as people working in a pixel art city. A busy session types at its desk. One that finishes or has a question walks down the stairs and waits in line on the sidewalk.

![Office](docs/resim/ofis.png)

## What it does

- **Departments.** On first launch it looks at your folders and suggests a city. You pick, name and color the departments. Up to six buildings can open, and the one at the top of the list gets the biggest building.
- **Furniture from folder names.** Rooms are furnished by what your folders are called: a folder with `weather` in its name brings a globe, `music` a guitar, `shop` a shopping cart.
- **Server room.** If you use Obsidian, your notes spin in the middle of the room. Click the room to open a map of your notes.
- **The line.** Finished work comes to you one by one. Press "OK" and the next one steps up. You can also answer a session right there.
- **Monitor.** Watch a video while you work. It pauses when a session needs you.

![Note map](docs/resim/harita.png)

## Requirements

- macOS 14 or later
- The Claude desktop app (Code tab) or Claude Code in the terminal
- Apple's command line tools: `xcode-select --install`

## Install

```bash
git clone https://github.com/Baolkun/sindicate.git
cd sindicate
./uygulama/yap.sh
open ~/Applications/Sindicate.app
```

`yap.sh` builds the app on your own Mac and puts it in `~/Applications`.

## Permissions

macOS asks for these the first time they are needed. If you say no, only that feature stops working.

| Permission | What it is for |
| --- | --- |
| Accessibility | Sending a message to a session from here, placing the Chrome window on the monitor |
| Desktop or Documents | Drawing the map if your Obsidian notes are in that folder |
| Chrome automation | Pausing and playing the Chrome video on the monitor |

## Privacy

Your sessions and notes never leave your Mac. The app only reads the session records in `~/.claude` and your Obsidian notes, it does not change them. It keeps its own settings in `~/Library/Application Support/Kontrol Merkezi/`. The server only listens on `127.0.0.1`.

## Development

```bash
python3 test_sunucu.py
node test_bolumler.mjs
node test_televizyon.mjs
python3 sunucu.py --kapi 8793
```

After the last command, open `http://127.0.0.1:8793` in your browser. The drawings are in `web/`, in plain JavaScript with no packages. File and variable names in the code are in Turkish.
