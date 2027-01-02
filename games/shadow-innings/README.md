# Shadow Innings

A 3D cricket game you play with your camera. Stand back, hold a real bat or an imaginary one and swing: the batsman follows your bat, or your whole body, and plays the shot you played.

Play: https://asmitsahu31.github.io/aksion-games/games/shadow-innings/

## Gully Cricket

A second game mode on its own page (`gully/`): street cricket with batting, bowling, fielding and running on ten different streets.

Play: https://asmitsahu31.github.io/aksion-games/games/shadow-innings/gully/

- **Controls**: keyboard and mouse, touch joystick and buttons, gamepad, the camera (swing to bat, bring your arm over to bowl) or a phone as the bat. Keys and touch buttons can be changed.
- **Ten streets**: colony, old city, market, village, school, rooftop, construction site, dense gully, festival and modern city, each with its own boundaries, obstacles, people, sounds, five times of day and five kinds of weather.
- **Gully rules**: one tip one hand, wall catch, roof out or six, last man bats on, one for the wall, broken windows, and arguments settled by stone, paper, scissors.
- **Matches**: 1 v 1 to 5 v 5, 1 to 10 overs, against the computer on three levels, two players on one device, practice, ten challenges and an eight-team cup.
- **Player and gear**: face, hair, clothes, name and number, ten bats, five balls, five wickets, coins, levels, awards and daily jobs, saved in the browser.

The ball is simulated 240 times a second with drag, spin (Magnus force), swing, friction and bounce (`gully/js/physics.js`), and it collides with every wall, car and stall. Models were made in Blender with Python scripts and are packed in `gully/art/`. Streets are described in `gully/js/maps.js`, the match engine is `gully/js/game.js` and the rules are in `gully/js/match.js`.

Limits: there is no online play, because that needs a server. Reflections on wet roads are mirror images of the scene (not screen-space reflections), and light shafts and soft focus are screen effects. All of these can be switched off in Settings. The Hindi voices are computer-made.

## Four ways to play

- **Pro shots** (the default): swing and time it. Your direction and speed choose the stroke, and the batsman plays it complete, from backlift to finish (`js/pro.js`). A red line in the camera picture shows where the bat goes for each ball and keeps time with it. The stroke starts with your downswing, so there is no wait. Reverse sweep: start with your hands on the leg side and swing across.
- **Bat swing**: the bat and hands are yours, and the game plays the feet and body like a trained batter, going forward to full balls and back to short ones. It needs only your head, hands and waist in view. For one player, runs are taken for you.
- **Full body**: the batsman copies your arms, legs and body, side-on stance included. Stand 2 to 3 m back so your feet show.

- **Phone bat**: hold your phone like a bat and play on a laptop. The phone's motion sensors give the bat's exact angle, face and speed about 60 times a second, and the batsman's bat follows it. The laptop camera is only used to read the pairing code and to see you step sideways.

Switch between the first three in the menu or on the pause screen. When you step sideways, the batsman moves across the crease with you.

### How the phone connects

The laptop shows one QR code. Scan it with the phone, tap Connect and hold still for a moment: the phone is now the bat. This works in both games (Shadow Innings: Phone bat. Gully Cricket: Use phone as bat).

The QR code opens `phone.html` with a one-time room name. The free public PeerJS service passes the two connection notes (`js/relay.js`), then phone and laptop talk over a WebRTC data channel (`js/link.js`), directly where the network allows it and through a PeerJS relay where it does not. Only motion readings and button taps are sent, never video. If that service cannot be reached, the older way still works: the phone shows a QR code back and the laptop camera reads it. `js/phonebat.js` turns the sensor readings into the bat, the moment of impact and the stroke.

If it will not connect, open `check.html` on the laptop: it tests the pairing service from your network.

In Gully Cricket the phone also bowls (point to aim, swing your arm over) and runs or catches (shake it or use the buttons).

Hold the phone tightly, use a wrist strap, and keep clear space around you.

## Swing analysis

After each shot, the small picture shows bat speed (hand speed without a real bat), timing and direction. The pause screen lists your last five swings. Speeds are estimates from the picture.

## Your own bat

Choose "I have a bat" and hold it up once. The game learns its colours, puts its picture on the 3D bat and follows its real angle. The bat is remembered on that device; "Scan again" replaces it. With "Play without a bat", the angle comes from your forearms.

Check there is clear space all around you, hold the bat tightly and do not use a real ball indoors.

## Choices

Pick these before a match or from the pause screen. They are remembered.

- Two batter names, right or left hand, one or two players
- Nets, or a match of 1 to 50 overs, at three speeds
- 8 bats, 10 stickers, your own words, colour and grip
- 8 balls: white, red, pink, orange, tennis, tape, glow and fire, in three sizes
- A circle where the ball will land, in 10 colours, or hidden
- Night under floodlights, evening or day
- Full screen, commentary, running, tracking quality and graphics

## Two players

Two people stand side by side in front of one camera: player 1 on the left of the screen, player 2 on the right. One bats, the other is the runner. After a hit, run on the spot to take runs. The more you both run, the faster you go, and on Medium and Hard you can be run out. Odd runs swap the strike, and so does the end of an over. The batter's name is at the top.

## How it works

1. The browser opens the front camera or webcam. Video is processed on the device and never sent. Only the last six swings are held in memory, for the replay.
2. MediaPipe Pose Landmarker finds up to two bodies in each frame, in a worker (`js/tracker.js`). Each player has their own smoothing, scale and stance. Laptops use the precise model and phones the fast one, and slow devices switch to the fast one by themselves.
3. `js/strokes.js` follows the hands, measured in torso lengths, and names the stroke from its path, height, speed and knee bend. "Teach my shots" records two examples of eight shots per player and compares swings with those too.
4. `js/match.js` compares the bottom of the swing with the ball's arrival, then works out timing, direction, fielding and runs. The game learns the camera's delay as you play.
5. `js/battrack.js` finds a real bat in the picture by its colours, evening out dark rooms first. `js/batsman.js` copies every joint and the bat live and carries movement forward to hide the camera's delay. `js/rig.js` is the skeleton and `art/*.bin` are the body meshes.
6. `js/voice.js` plays the commentary from `voice/commentary.mp3`. It can be turned off in Settings or on the pause screen.

## Shots

31 strokes, right- and left-handed (`js/strokes.js` has the list, `js/pro.js` the animation):

- **Drives**: straight, cover, square, on, back-foot punch, kneeling cover drive, inside-out drive
- **Leg side**: flick, leg glance, pull, hook, short-arm pull, one-leg pull, sweep, paddle sweep
- **Off side**: square cut, late cut, upper cut, reverse sweep, switch hit
- **Big hits**: lofted drive, down the track, helicopter shot, wristy whip, slog over midwicket, slog sweep, flat-bat smash
- **Behind the keeper**: scoop, ramp, reverse scoop
- **Defence**: block, off the front or back foot

"See the shots" shows each one in slow motion from three sides, and "Practise this shot" bowls only balls that suit it.

In Pro shots, Phone bat and swipes, the game asks for a stroke that suits each ball. Swing roughly that way and the batsman plays it. **Batting style** (Every shot, Textbook, Finisher, 360 degrees, Power hitter, Wristy) decides which signature strokes come up. The styles are general and are not based on any real player.

## Watch my batting

The last six swings can be replayed from the pause screen, the end screen or "Watch my swing" under the small picture. Your swing plays in slow motion next to the same stroke played properly, with both bat paths drawn, scores for timing, path, backlift, follow-through, head and speed, and two things to work on (`js/record.js`, `js/studio.js`). The scores are estimates. The pictures stay in the tab's memory and are gone when it closes, unless you save a swing as a video.

## Without a camera

Swipe in the direction you want to hit, or use the keyboard: W straight, E cover, D cut, A pull, Q flick, S sweep, F reverse sweep, X scoop, Z hook, R upper cut, Space loft, C block, Esc pause.

## Tips for tracking

Prop the phone at chest height, stand about 2 to 2.5 m back (3 m for two players, with the phone sideways) so your head and hips show, and have light in front of you. The camera needs an https page or localhost.

## Credits

- Player bodies, faces, skin, hair and clothes are built from the MakeHuman assets (CC0, makehumancommunity.org), then fitted to the game's own skeleton (`js/parts.js`, `art/people.gz`).
QR codes: qrcode-generator by Kazuhiko Arase (MIT) and jsQR (Apache 2.0, licence in `lib/qr`). Commentary voices were made with Kokoro (Apache 2.0). Three.js (MIT). MediaPipe Tasks Vision 0.10.21 and Pose Landmarker Lite and Full (Apache 2.0, licence in `lib/mediapipe/LICENSE`). Teko and Mukta fonts (SIL OFL). Characters, stadium and sounds are made in code.
