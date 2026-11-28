# The Devil's Hour

A web app for hosting the Devil's Hour mafia game. God creates a room, players join with a code, and roles, nights, nominations and votes all run on the players' phones.

- `index.html` is the whole app, deployed as-is (static, no build step).
- `src/` holds the editable source. Run `python3 src/build.py` from a folder that has `node_modules/mqtt` and `node_modules/qrcode-generator` to rebuild `index.html`.

Phones sync through public MQTT relays (EMQX, HiveMQ, Mosquitto) used all at once, and God's phone acts as the game server.
