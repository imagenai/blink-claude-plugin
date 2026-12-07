# Blink by Imagen (desktop app) for Claude

Blink is a photo app by Imagen for Mac and Windows. It makes albums from your photos, picks the keepers and edits them in your style. This plugin lets Claude Code and Cowork use the Blink app on your computer: make an album from a memory card or a folder, cull it, change its look, mask and export, while you watch it happen in Blink.

## Requirements

- Blink for macOS or Windows, installed from [hiblink.com](https://hiblink.com) and signed in.
- In Blink, open the profile menu, choose **Connect to Claude** and turn on **Let Claude use Blink**.
- Node.js on your PATH, to run the small connector in `server/blink.mjs`.
- Claude Code, or a Cowork session that runs on your computer. Claude chat on the web doesn't load local servers.

## Install

In Claude Code:

```
/plugin marketplace add imagenai/blink-claude-plugin
/plugin install blink-by-imagen@imagen
```

Blink has to be open while Claude uses it. The plugin never starts Blink on its own.

## What Claude can do

- Find memory cards and photo folders, and make an album from them.
- Follow an album while Imagen edits it, and open it in Blink.
- Select photos, mark keepers and rejects, and adjust exposure, color and other sliders.
- Add and change masks, undo, and reset a photo to Imagen's edit.
- Export photos, and rename, archive or delete albums. Creating or deleting an album, changes to many photos and signing out ask you first.

Every tool is labeled read-only or not, and destructive tools are marked as such.

## How it works

Blink runs the MCP server inside the app. `server/blink.mjs` finds Blink's local socket in Blink's settings folder (a named pipe on Windows) and passes messages between Claude and Blink. The socket only accepts connections from your own user account. The connector has no dependencies and makes no network requests.

## Data and privacy

The connector itself sends nothing over the network. Blink does the work with your Imagen account: when Claude makes an album, Blink uploads those photos to Imagen to edit them, exactly as when you make an album yourself. Photo previews and results that Claude asks for go to Claude as part of the conversation.

Privacy policy: [imagen-ai.com/privacy-policy](https://imagen-ai.com/privacy-policy/). Terms of use: [imagen-ai.com/terms-of-use](https://imagen-ai.com/terms-of-use/).

## Support

[support.imagen-ai.com](https://support.imagen-ai.com) or support@imagen-ai.com.

## License

MIT. See [LICENSE](LICENSE).
