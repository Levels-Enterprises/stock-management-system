# 0005. Dark cards from the concept image; status colours kept apart from the brand

Date: 21 December 2026. Status: Accepted.

## Context

The client's concept image shows the six modules as dark rounded cards with simple line icons. Store staff must read expiry status at a glance, in poor light, on a phone.

## Decision

- Partner pages use the dark card style from the concept image; work screens use light panels for long tables.
- All colours are custom properties in `site/css/style.css`. Status colours (expired red, urgent amber, soon blue, in date green) are used only for status, always with a text label, never colour alone.
- System fonts only, so the site loads no third-party fonts and the content security policy can stay strict.
- Layout uses the full screen width with fluid padding, and is checked at 2560 and 390 pixels wide.

## Consequences

- When the client supplies a logo and colours (sign-off item D2), only the tokens change.
