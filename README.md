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

## Install

You need a Mac with macOS 14 or later, and Claude Code: either the Claude desktop app (Code tab) or the terminal version. There is no ready-made download. Your Mac builds the app from this code with a few commands.

**1. Open Terminal.** Press `Cmd + Space`, type `Terminal` and press Return.

**2. Install Apple's free command line tools.** Paste this line and press Return:

```bash
xcode-select --install
```

Click Install in the window that opens and wait until it finishes. If Terminal says the tools are already installed, go to the next step.

**3. Download the code.**

```bash
git clone https://github.com/Baolkun/sindicate.git ~/sindicate
```

**4. Build the app.** When it is done, it prints where it put the app: the `Applications` folder inside your home folder.

```bash
~/sindicate/uygulama/yap.sh
```

**5. Open it.**

```bash
open ~/Applications/Sindicate.app
```

From now on you can open it from Spotlight like any other app. To keep it in the Dock, right-click its icon and choose Options > Keep in Dock.

## First launch

1. The **Build your city** panel opens with departments suggested from your folders.
2. Rename, reorder or remove departments, and move folders between them. If you do not want to choose, click **Use the suggestion**.
3. Click **Build the city**. You can change all of this later with the **departments** button at the top.

If you have never used Claude Code on this Mac, the offices stay empty until you start a session.

## Permissions

macOS asks for these the first time they are needed. If you say no, only that feature stops working.

| Permission | What it is for |
| --- | --- |
| Accessibility | Sending a message to a session from here, placing the Chrome window on the monitor |
| Desktop or Documents | Drawing the map if your Obsidian notes are in that folder |
| Chrome automation | Pausing and playing the Chrome video on the monitor |

## Update

Quit Sindicate, then run:

```bash
git -C ~/sindicate pull
```

```bash
~/sindicate/uygulama/yap.sh
```

Your departments are kept. macOS may treat the new build as a different app and ask for the permissions again.

## Uninstall

Quit Sindicate and move these to the Trash:

- `~/Applications/Sindicate.app`
- `~/sindicate`
- `~/Library/Application Support/Kontrol Merkezi` (your departments and archive)
- `~/Library/WebKit/local.kontrol-merkezi` and `~/Library/HTTPStorages/local.kontrol-merkezi` (sites you signed in to on the monitor)

To open one of them, choose Go > Go to Folder in Finder and paste the path. Your Claude sessions are not affected.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| `git` or `swiftc` is not found, or macOS offers to install developer tools | Finish step 2, then try again. |
| The app says "Apple's developer tools are needed" | Click Install, wait until it finishes, then open the app again. |
| Send keeps asking for Accessibility although it is on | This can happen after an update. In System Settings > Privacy & Security > Accessibility, remove Sindicate with the minus button, then press Send again and allow it. |
| The server room has no notes | Open your vault in Obsidian once. If it is in Desktop or Documents, also allow Sindicate in System Settings > Privacy & Security > Files & Folders. |
| The Chrome video does not pause by itself | In Chrome's menu bar, turn on View > Developer > Allow JavaScript from Apple Events. Any app you gave Automation permission for Chrome can then run commands in your pages, so turn it off when you do not need it. |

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

## License

[MIT](LICENSE)
