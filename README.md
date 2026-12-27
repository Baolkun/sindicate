# Sindicate

A Mac app that shows your Claude Code sessions as people working in a pixel art city. A busy session types at its desk. One that finishes or has a question walks down the stairs and waits in line on the sidewalk.

![Office](docs/resim/ofis.png)

## What it does

- **Departments.** On first launch it looks at your folders and suggests a city. You pick, name and color the departments. Up to six buildings can open, and the one at the top of the list gets the biggest building.
- **Move people.** With no panel, map or monitor open, drag a person and drop them on another department. They keep that desk until you move them again.
- **Hire.** The **Hire** button (the person with a plus) starts a new session: pick a department and folder, write the task and press Hire. The session starts in Claude while you stay here.
- **Furniture from folder names.** Rooms are furnished by what your folders are called: a folder with `weather` in its name brings a globe, `music` a guitar, `shop` a shopping cart.
- **Arrange the rooms.** The armchair button opens a grid in every room. Drag desks, furniture and plants to a new spot or another room, drag new pieces in from the list, turn a desk with `R`, remove a piece with `Delete`. The way to the door stays free. **Done** saves it, **Reset room** brings the automatic room back.
- **Server room.** If you use Obsidian, your notes spin in the middle of the room. Click the room to open a map of your notes.
- **Usage limits.** Three glass tanks on the street fill up as you use your Claude plan: the 5-hour limit, the weekly limit and the weekly limit of a model. They turn yellow at 70% and red at 90%. Click them to see when each limit resets.
- **The line.** Finished work comes to you one by one. Press "OK" and the next one steps up. You can also answer a session right there.
- **Monitor.** Watch a video while you work. It pauses when a session needs you.

![Note map](docs/resim/harita.png)

## Install

You need a Mac with macOS 14 or later, and Claude Code: either the Claude desktop app (Code tab) or the terminal version.

1. **[Download Sindicate](https://github.com/Baolkun/sindicate/releases/latest/download/Sindicate.zip)** and double-click the zip if it did not open by itself.
2. Drag **Sindicate** to your Applications folder.
3. Open it.

If your Mac does not have Apple's free command line tools, Sindicate offers to install them and starts by itself when they are ready.

## First launch

1. The **Build your city** panel opens with departments suggested from your folders.
2. Rename, reorder or remove departments, and move folders between them. If you do not want to choose, click **Use the suggestion**.
3. Click **Build the city**. You can change all of this later with the **Edit departments** button at the top (the buildings with a pencil).
4. A short tour shows you around. To see it again, press the **?** button at the top.

If you have never used Claude Code on this Mac, the offices stay empty until you start a session.

## Permissions

macOS asks for these the first time they are needed. If you say no, only that feature stops working.

| Permission | What it is for |
| --- | --- |
| Accessibility | Sending a message to a session from here, hiring, placing the Chrome window on the monitor |
| Desktop or Documents | Drawing the map if your Obsidian notes are in that folder |
| Chrome automation | Pausing and playing the Chrome video on the monitor |

## Update

Quit Sindicate, [download it again](https://github.com/Baolkun/sindicate/releases/latest/download/Sindicate.zip) and replace the old one in Applications. Your departments are kept.

## Uninstall

Quit Sindicate and move these to the Trash:

- `Sindicate` in your Applications folder
- `~/Library/Application Support/Kontrol Merkezi` (your departments and archive)
- `~/Library/WebKit/local.kontrol-merkezi` and `~/Library/HTTPStorages/local.kontrol-merkezi` (sites you signed in to on the monitor)

To open one of them, choose Go > Go to Folder in Finder and paste the path. Your Claude sessions are not affected.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| The app says "Apple's developer tools are needed" | Click Install and wait. If you closed Apple's window, quit Sindicate and open it again. |
| Send keeps asking for Accessibility although it is on | This can happen after an update. In System Settings > Privacy & Security > Accessibility, remove Sindicate with the minus button, then press Send again and allow it. |
| The limit tanks show a question mark | Click them and press Connect. Claude opens its own sign-in page in your browser, once. The sign-in is kept by Claude's own command line tool, Sindicate only asks that tool for the numbers. |
| The server room has no notes | Open your vault in Obsidian once. If it is in Desktop or Documents, also allow Sindicate in System Settings > Privacy & Security > Files & Folders. |
| The Chrome video does not pause by itself | In Chrome's menu bar, turn on View > Developer > Allow JavaScript from Apple Events. Any app you gave Automation permission for Chrome can then run commands in your pages, so turn it off when you do not need it. |

## Privacy

Your sessions and notes never leave your Mac. The usage limits come from Claude's own command line tool, which asks Anthropic for them every few minutes. This uses no tokens. The app only reads the session records in `~/.claude` and your Obsidian notes, it does not change them. It keeps its own settings in `~/Library/Application Support/Kontrol Merkezi/`. The server only listens on `127.0.0.1` and gives data only to the app itself, which gets a new secret key on every start.

## Build it yourself

This needs Apple's command line tools (`xcode-select --install`). The app goes to the `Applications` folder inside your home folder. To update, quit Sindicate, run `git pull` in the folder and build again. macOS may ask for the permissions again after each build.

```bash
git clone https://github.com/Baolkun/sindicate.git ~/sindicate
```

```bash
~/sindicate/uygulama/yap.sh
```

## Development

```bash
python3 test_sunucu.py
for t in test_*.mjs; do node "$t" || break; done
python3 sunucu.py --kapi 8793
```

After the last command, open the address it prints in your browser. The address carries a key that changes on every start; without it the server gives out no data. The drawings are in `web/`, in plain JavaScript with no packages. File and variable names in the code are in Turkish.

## Support

Sindicate is free. If it helps you, you can [sponsor it on GitHub](https://github.com/sponsors/Baolkun).

## License

[MIT](LICENSE)
