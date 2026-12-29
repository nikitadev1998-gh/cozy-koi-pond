# Koi Pond: a cozy place to code

Six calm, animated backgrounds in one Claude Code mod. Soft colors and gentle motion keep long sessions comfortable, while koi, lily pads and lanterns quietly show your context, tokens, weekly limit and working subagents. Switch between Koi Pond, Night, Spring, Autumn, Rain and Winter with one click.

It draws behind the chat in the Code tab of the Claude desktop app.

![The six ponds](assets/scenes.png)

![Night: glowing koi swim while subagents work](assets/night.gif)

## Install

In the Claude desktop app: choose **+** next to the prompt box, then **Plugins**, then **Add marketplace**. Enter `nikitadev1998-gh/koi-pond`, then add the plugin.

In a Claude Code terminal session:

```
/plugin install koi-pond --marketplace nikitadev1998-gh/koi-pond
```

From a shell:

```bash
claude plugin install koi-pond --marketplace nikitadev1998-gh/koi-pond
```

Then open a new chat in the Code tab, or run `/reload-plugins`.

## What you see

| In the pond | What it means |
| --- | --- |
| Koi, or penguins in Winter | Subagents working now, up to four, listed by type and model |
| A golden koi, paper boat, turtle or big penguin | Claude itself is working |
| Lotus, bridge lanterns, branch, bamboo or igloo | How full the context is, against the context size you picked |
| The ring at the top left | Your weekly limit, and when it resets |
| Lily pads, or slabs of ice | The models used most in this session, sized by tokens |

## Using it

- Click a pond in the small tray at the bottom right to switch.
- New chats open with the pond you picked last.

| Command | What it does |
| --- | --- |
| `/scene` | Switches to the next pond |
| `/scene [koi-pond\|night\|spring\|autumn\|rain\|winter]` | Switches to the pond you name |
| `/pond` | Opens the same figures in a side panel |

## Good to know

- The tray ignores clicks while a question, permission request or menu is open. `/scene` can be used instead.
- An open side panel covers the right side of the pond.
- The pond changes the app's colors to match while it is on. Turn the plugin off to get your own theme back.
- Token counts leave out text that was re-read from the cache, and start from zero in each chat.

## Privacy

Everything is drawn on your computer from figures Claude Code already has. The plugin makes no network requests, runs no programs and reads none of your files. It saves one thing: the name of the pond you picked last.

## How it is built

A small reference for people, and AI assistants, making their own Claude Code mod. [llms.txt](llms.txt) has the same map in short form.

| File | What it does |
| --- | --- |
| `.claude-plugin/plugin.json` | The plugin's name, version and description |
| `.claude-plugin/marketplace.json` | Lets this repository be added as a marketplace |
| `hooks/hooks.json` | Points Claude Code at the hooks module |
| `hooks/register.tsx` | All the hooks: reads usage, sets the theme, draws the backdrop and the side panel, answers the commands |
| `hooks/koi.ts` | The shared layout, the koi and the default pond |
| `hooks/ponds.ts`, `hooks/winter.ts` | The other five ponds |
| `hooks/leads.ts` | The paper boat and the turtle |
| `hooks/switcher.ts` | The tray that switches ponds |
| `hooks/scene.ts` | Wording, number formats and safe text for the drawing |
| `hooks/pond-themes.ts` | The app colors for five of the ponds |
| `hooks/make-colors.js`, `hooks/make-colors.d.ts` | Theme helper from Claude Code's mod authoring kit |
| `types/index.d.ts` | The shape of the mod's saved state |
| `tests/koi-pond.test.tsx` | Tests |

Check a change with:

```bash
claude plugin validate .
claude plugin test .
```

## License

[MIT](LICENSE), except `hooks/make-colors.js` and `hooks/make-colors.d.ts`, which come from Claude Code's mod authoring kit and are not covered by it.
