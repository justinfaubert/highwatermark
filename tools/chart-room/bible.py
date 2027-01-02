"""The chart room's bible: what exists in the game, what the team has decided, and what is only proposed.

Statuses
  built     in a release (version given)
  wip       in the 0.7 worktree, not released
  direction agreed intent from the Vesper notebook, the project file or Justin; specifics may be open
  proposal  suggested in the chart-room conversation, not agreed
"""
import json, sys

STATUS = {
  'built': {'label': 'Built', 'note': 'In a release'},
  'wip': {'label': 'In progress', 'note': 'In a feature worktree, not on main yet'},
  'direction': {'label': 'Direction', 'note': 'Agreed intent; details may be open'},
  'proposal': {'label': 'Proposal', 'note': 'Suggested, not agreed'},
}

META = {
  'title': 'The High-Water Mark',
  'premise': 'Every year the Hotel Miramar sends a list of its drowned to Vesper. Every year, someone signs for it.',
  'world': 'The sea has two surfaces. There is a Santa Liria on each, and gravity draws the people of each city toward their own feet. Vesper keeps those surfaces apart. The city on his eyelid is inhabited; some of the lights under his lashes are kitchen windows.',
  'build': '0.7.0 released',
  'cells': 40,
  'target': '400–550 cells across both surfaces (proposal, for a 12–14 hour first run)',
}

# Release history, oldest first.
RELEASES = [
  {'v': '0.1', 'name': 'The Seventh Floor', 'text': 'The Miramar prototype: eight rooms, Celia and Silvio on opposite sides of the waterline, the safe, the Tide Spurs, the Bell suit and the Cantor.'},
  {'v': '0.2', 'name': 'The Long Arcade', 'text': '27 cells, 65 enemies, two forks (split shot or dash cut), the Regent of Glass, and Night Watch.'},
  {'v': '0.3', 'name': 'The Service Shaft', 'text': 'The dead courier’s postbag, the four-screen climb, the Postmaster, the Addressee and the last prayer.'},
  {'v': '0.4', 'name': 'Return Post', 'text': 'Independent aim, swimming with inertia, saves, and the Arcade linked to the Shaft by the mail hatch and the freight lift.'},
  {'v': '0.5', 'name': 'Santa Liria', 'text': 'The town, the Lower Bell, the cup that carries currents, the fourth spoon and Mara’s return.'},
  {'v': '0.6', 'name': 'Fort Serein', 'text': 'Two yards of the salt watch that hear, hunt and free prisoners; the charter decides who sets the price of salt.'},
  {'v': '0.7', 'name': 'The Changing Watch', 'text': 'Sentries change beats, search for a missing partner and follow up rope ladders; Alma’s red tin ties the watch to Lio’s family and opens the baker’s stair; both heroes climb brass rails.'},
]

# ---------------------------------------------------------------- regions
# mx/my/n follow arcRooms in game/07-arcade.js (one unit = one 960px cell).
R = []
def region(id, name, short, mx, my, n, status, v, art, text, **k):
  d = {'id': id, 'kind': 'region', 'name': name, 'short': short, 'mx': mx, 'my': my, 'n': n,
       'status': status, 'v': v, 'art': art, 'text': text}
  d.update(k); R.append(d); return d

region('shore', 'The Outer Sea', 'Shore', -4, 3, 1, 'built', '0.5', 'vesper',
  'The last post, west of the cobbler. Lower the chipped cup, lift it when the water holds still, and the score falls away: Vesper is there. After supper, stepping off the post is a sea passage that comes up under the Procession.',
  people=['vesper'], things=['cup'],
  quotes=[['The last post', 'A white cup under a red sun. Beneath it in a rough hand, “Lift it when the water holds still.”'],
          ['The Outer Sea', 'In the black water below the pier, a second Santa Liria. The people in the streets look up.']])
region('liria', 'Santa Liria', 'Santa Liria', -3, 3, 2, 'built', '0.5', 'liria',
  'The town on the quay. Nico and his nets, the cobbler’s window with a missing woman’s boots, bitter oranges above the awnings, the ferry to the Lower Bell and the red pennant for the boat to the fort. In 0.7 the bakery under the awnings gets its night baker back.',
  people=['nico', 'sardine', 'lio'], things=['net', 'tin', 'stairkey'],
  quotes=[['The cobbler’s window', 'A woman’s boots, resoled for the seventh time. There is no wear on them. The ticket says “Mara. Wednesday.”'],
          ['Lio', 'It’s a girl. I’m twenty-six years older than my sister. I’ve been an only child a very long time.']])
region('lowerBell', 'The Lower Bell', 'Lower Bell', -2, 4, 1, 'built', '0.5', 'lowerBell',
  'A night market inside the great bronze bell that fell thirty years ago. Alma’s stove, Inez’s sewing counter, the sea chest with the chipped cup. Supper is served here, and the fourth spoon knocks against the bowl.',
  people=['alma', 'inez', 'mara'], things=['cup', 'knot', 'hearth'],
  quotes=[['The fourth spoon', 'It knocks twice against the bottom of the bowl.'],
          ['Mara', 'I used to tell him the sea went all the way around. I was wrong. It’s two seas. They fit exactly.']])
region('saltPans', 'Fort Serein · the Salt Pans', 'Salt Pans', -3, 2, 2, 'built', '0.6 · 0.7', 'saltPans',
  'The lower yard of the salt fort. Five sentries on assigned decks, a reserve behind the bell, and a surf that covers footsteps for 2.5 seconds of every 9.6. In 0.7 the sentries have names, Lio and Paz change beats at the blue crate, and the red tin can send Lio home.',
  people=['lio', 'paz', 'watch'], foes=['watch'], things=['coin', 'grip', 'surf', 'douse', 'tin', 'climb', 'pursuit', 'watchai'],
  quotes=[['Lio', 'Who has the ovens?'], ['Paz', 'Ask Alma. Red tin.']])
region('weighHouse', 'Fort Serein · the Weigh House', 'Weigh House', -1, 2, 2, 'built', '0.6', 'weighHouse',
  'The treasury: a colossal balance with salt on one pan and the Pelican Eye on the other, an alarm line above the scales, the captain, and the charter at the east desk. Clear both yards and decide who sets the price of salt, the fleet or the kitchen.',
  people=['captain', 'watch'], foes=['captain', 'watch'], things=['charter', 'cutline', 'stairkey'],
  quotes=[['The entry below', 'When the last watch has stood down, the bearer of this book shall set the price of salt.'],
          ['A scratched instruction', 'The scales can tell a grain of salt from a ruby. They cannot tell a man from his weight in salt.']])
region('emporium', 'The Gunsmith', 'Shop', -1, 3, 1, 'built', '0.2', 'emporium',
  'The shop between town and the Viaduct: a saber upgrade, a faster charging spring, and toll rights that pay for saber kills. After the last prayer the counter changes and the freight passage to the mailroom opens both ways.',
  things=['shop', 'freight'])
region('viaduct', 'Sunset Viaduct', 'Viaduct', 0, 3, 3, 'built', '0.2', 'viaduct',
  'The first bridge east. Wardens with shields, wax moths overhead. It teaches the charged shot that pierces a shield and the saber that returns a dart.',
  foes=['warden', 'moth'], things=['charge', 'deflect'])
region('atrium', 'The Orpheum', 'Orpheum', 3, 3, 3, 'built', '0.2', 'atrium',
  'The theatre where the Arcade splits: the high door to the bells and the Moth House, the low door underwater to the Procession. The organ door opens from the far side.',
  foes=['warden', 'moth'])
region('belfry', 'Belfry Walk', 'Belfry', 3, 1, 3, 'built', '0.2', 'belfry',
  'Bells above the clouds. A balcony guard throws blades before leaping down. Proposal: this is where the person rings the watches.',
  foes=['warden'])
region('aviary', 'The Moth House', 'Moth House', 6, 1, 3, 'built', '0.2', 'aviary',
  'Hanging cages and wax moths. Silence the guards for the high fork: a split round from every charged shot. A hidden spring murmurs above the cages.',
  foes=['moth'], things=['fork'])
region('fontaine', 'The Violet Spring', 'Spring', 7, 0, 1, 'built', '0.2', 'fontaine',
  'A hidden spring above the Moth House. Recover the pearl and return.')
region('undertow', 'The Procession', 'Procession', 3, 5, 3, 'built', '0.2', 'undertow',
  'Underwater, past a procession of drowned stone faces. When the patrol falls, a winged envelope marks the hatch to the mailroom. After supper, the sea passage from the last post comes up here.',
  foes=['pike', 'ray'], things=['swim'])
region('ossuary', 'Mouth of the Deep', 'Mouth', 6, 5, 3, 'built', '0.2', 'ossuary',
  'The ribs of a leviathan. Hunt the guard for the low fork, which turns the dash into a cut. Pikes can leave a scale that shortens dash recovery.',
  foes=['pike', 'ray'], things=['fork'])
region('organ', 'The Grand Organ', 'Organ', 6, 3, 3, 'built', '0.2', 'organ',
  'Two notes wake the organ: the crown needs both tuning forks. Played together, they sound exactly like the bell at the reception desk.',
  foes=['warden', 'moth'])
region('crown', 'Storm Crown', 'Crown', 9, 3, 3, 'built', '0.2', 'crown',
  'The last watch on the bridge. Strike the red darts back at them.', foes=['warden', 'moth'])
region('throne', 'Regent of Glass', 'Regent', 12, 3, 1, 'built', '0.2', 'throne',
  'The Arcade’s last stage. Dash through the dive and fire at the exposed heart. Proposal: a lieutenant, not a god.',
  foes=['regent'], quotes=[['A receipt', 'The crown is hollow. Inside, a slip from the cloakroom of the Miramar.']])
# The Service Shaft is drawn the way the in-game atlas draws it: a narrow column under the Gunsmith.
region('office', 'The Dead Letter Office', 'Office', -0.8, 3.98, 0.9, 'built', '0.3', 'court',
  'Where the Addressee signs Vesper’s name to the Miramar’s annual list of the drowned. Cut the red letters back to crack the wax seal. Every letter you return pays 8 G and changes the ending.',
  shaft=True, people=['addressee'], foes=['addressee'], things=['letters'],
  quotes=[['The Addressee', 'I signed his name. Would you have preferred to know how far the stairs went on?'],
          ['The last prayer', 'There is no heaven behind the seal. There is a stool, a pen, and eleven thousand letters written in the same hand.'],
          ['The letter', 'Please let my mother die before the water reaches the bed.']])
region('shaft', 'The Service Shaft', 'Shaft', -0.8, 4.53, 0.9, 'built', '0.3 · 0.4', 'shaft',
  'Four screens of mail shaft: ride the bubble column through the surface, kick between gold walls, defeat the Postmaster’s moths for the winged letter, The Unsent.',
  shaft=True, foes=['moth'], things=['wallkick', 'swim'],
  quotes=[['The courier’s boots', 'There is salt inside them, and a thumbprint where a child has tried to polish the brass.']])
region('mailroom', 'The Flooded Mailroom', 'Mailroom', -0.8, 5.08, 0.9, 'built', '0.3', 'mail',
  'The Sounder’s flooded mailroom: four aquatic hunters, darts to cut back at their senders, and a dead courier’s postbag. The hatch from the Procession comes in here; the freight lift climbs to the Gunsmith.',
  shaft=True, foes=['pike', 'ray'], things=['freight', 'deflect'],
  quotes=[['Office of petitions', 'Each year the Miramar sent a list of its drowned to Vesper. Each year a receipt came back down the stairs.']])
region('miramar', 'Hotel Miramar · the Seventh Floor', 'Miramar', -6.6, 1.15, 2.1, 'built', '0.1', 'hotel',
  'The original eight-room story: a hotel in the lake. Celia and Silvio start on opposite sides of the waterline. The safe in Room 506, the Tide Spurs, the Bell suit on the roof, the Gilled Lock, the Hanging Gardens, the lost salon, and the Cantor in the lower cistern. Where Miramar sits relative to Santa Liria is not on any map yet.',
  block=True, people=['celia', 'silvio', 'room506'], foes=['cantor', 'pike', 'ray'], things=['lockpick', 'toll'],
  rooms=[['Hotel Miramar', 'The landing', 'hotel'], ['Below the landing', 'The old district', 'deep'], ['Room 506', 'The former proprietor', 'room'],
         ['The rooftops', 'The courier’s chest', 'roof'], ['The Gilled Lock', 'The shutter guard', 'sluice'], ['Hanging Gardens', 'The moon pool', 'well'],
         ['The lost salon', 'Secret room', 'vault'], ['The seventh floor', 'The lower cistern', 'boss']],
  quotes=[['Room 506', 'Mrs. Venn, are you planning to wear those boots all evening?'],
          ['A brass plaque', 'For Mrs. Venn, who made a concert hall out of the place we came to drown.'],
          ['His father’s hand', 'I have left the hotel with someone who will fight for it. I could think of no better way to leave it to you.']])

HORIZON = [
  {'id': 'h-bone', 'name': 'A bone-blue city grown around a face'},
  {'id': 'h-ochre', 'name': 'An ochre procession of impossible animals'},
  {'id': 'h-clerks', 'name': 'A backwater of very literal clerks'},
  {'id': 'h-swamp', 'name': 'An island of nocturnal swamps'},
  {'id': 'h-frontier', 'name': 'A brutal sword-and-sorcery frontier'},
  {'id': 'h-folded', 'name': 'Folded halls, incompatible gravities'},
]
for h in HORIZON:
  h.update({'kind': 'horizon', 'status': 'direction',
            'text': 'A deferred place from the project file. Treat inspirations as questions for original places: a place earns its spot on the map through distinctive actions, inhabitants and reasons to return. Start with what its people need, how they live and the physical rules.'})

# Routes between places. kind: door, ferry, boat, hatch, freight, sea, stair, fork, secret
ROUTES = [
  ['shore', 'liria', 'door', 'built', 'West past the cobbler'],
  ['liria', 'emporium', 'door', 'built', 'East through the arch'],
  ['emporium', 'viaduct', 'door', 'built', ''],
  ['viaduct', 'atrium', 'door', 'built', 'Clear the bridge'],
  ['atrium', 'organ', 'door', 'built', 'Opens from the far side'],
  ['organ', 'crown', 'door', 'built', 'Needs both forks'],
  ['crown', 'throne', 'door', 'built', ''],
  ['atrium', 'belfry', 'door', 'built', 'The high door'],
  ['belfry', 'aviary', 'door', 'built', ''],
  ['atrium', 'undertow', 'door', 'built', 'The low door'],
  ['undertow', 'ossuary', 'door', 'built', ''],
  ['aviary', 'organ', 'fork', 'built', 'Gold door, high fork'],
  ['ossuary', 'organ', 'fork', 'built', 'Gold door, low fork'],
  ['aviary', 'fontaine', 'secret', 'built', 'A spring murmurs above the cages'],
  ['liria', 'lowerBell', 'ferry', 'built', 'The little ferry'],
  ['liria', 'saltPans', 'boat', 'built', 'Red pennant on the quay'],
  ['saltPans', 'weighHouse', 'door', 'built', ''],
  ['liria', 'weighHouse', 'stair', 'built', 'Baker’s stair over the scales (0.7)'],
  ['saltPans', 'atrium', 'boat', 'built', 'Salt boat after the charter'],
  ['emporium', 'office', 'door', 'built', 'Down to the Shaft'],
  ['office', 'shaft', 'door', 'built', ''],
  ['shaft', 'mailroom', 'door', 'built', ''],
  ['mailroom', 'undertow', 'hatch', 'built', 'The winged hatch'],
  ['mailroom', 'emporium', 'freight', 'built', 'Freight lift after the last prayer'],
  ['shore', 'undertow', 'sea', 'built', 'Step off the last post (after supper)'],
  ['miramar', 'shore', 'unknown', 'proposal', 'Where is Miramar? Undecided'],
]

# ---------------------------------------------------------------- cast
C = []
def person(id, name, role, status, v, sprite, text, **k):
  d = {'id': id, 'kind': 'cast', 'name': name, 'role': role, 'status': status, 'v': v, 'sprite': sprite, 'text': text}
  d.update(k); C.append(d); return d

person('celia', 'Celia', 'Hero · Mrs. Venn', 'built', '0.1', 'celia',
  'Raven hair with one white forelock, ivory and gold, a crimson sash. Dry and practical under pressure. The Miramar story opens on her boots; the town knows her as Mrs. Venn.',
  home='liria', art='celia-miramar', group='heroes',
  voice='Short, unimpressed, specific. Notices mechanisms before people.',
  wants='To keep what was left to her.', knows='Silvio hid her Bell suit on the roof and signed her name.',
  lines=[['Celia', 'That isn’t me. Someone’s opened the spillway.']],
  arc='Direction: a person worth knowing, possibly close family, dies; only then does she face the bargain. Working preference: Celia forgets, the world remembers.')
person('silvio', 'Silvio', 'Hero', 'built', '0.1', 'silvio',
  'Raven curls, navy vest, silver bracers, a turquoise sash. His story starts with a stolen wrapper and his father’s last letter.',
  home='miramar', art='silvio-506', group='heroes',
  voice='Wry, affectionate, a son talking to his mother’s house.',
  wants='The wrapper, the letter, and what his father meant by it.',
  knows='His father left the hotel “with someone who will fight for it.”',
  lines=[['Silvio', 'They stole the wrapper and left all the money. That was my father’s last letter.'],
         ['Silvio', 'Well, Mother. It seems we owe Mrs. Venn a drink.']],
  arc='Direction: needs an authored relationship to the same crisis, with room for a different decision. Proposal: someone on the other surface he knows only through dead letters; his draft is the one where everyone else forgets.')
person('alma', 'Alma', 'Cook under the bell', 'built', '0.5', 'alma',
  'Runs the stove in the Lower Bell and Nico’s life. Wants a cup of seawater from the last post, in the chipped cup and no other. Remembers a contract under which a keeper can bear the sea for a night at the price of a face.',
  home='lowerBell', group='bell', voice='Instructions and quantities. Recipes as love.',
  wants='A place set for Mara.', knows='The old contract: a night of Vesper’s burden for a forgotten face.',
  lines=[['Alma', 'I need a cup of seawater. That chipped one in the chest on the left. Any other and she’ll know.'],
         ['Alma’s recipe', 'Salt from the chest. Bitter oranges from above the cobbler’s. Boil until a drop sets on a cold spoon.']])
person('nico', 'Nico', 'Fisherman on the quay', 'built', '0.5', 'nico',
  'Mara’s son. Takes his missing mother’s boots to the cobbler on Wednesdays. Sells you a share in a net for 12 G and pays 9 G for every new stretch of road or water you clear, or 18 under the fleet charter.',
  home='liria', group='bell', voice='Teasing, practical, keeps accounts in fish.',
  wants='A net, and his mother back.', knows='Where the boats can put in.',
  lines=[['Nico', 'Have the fish. If you see a cat out west, tell her I waited.'],
         ['Nico', 'Mother came in whistling. Do you know, all these years I’d remembered the tune wrong.']])
person('inez', 'Inez', 'Seamstress and sailmaker', 'built', '0.5', 'inez',
  'Works the sewing counter in the Lower Bell. Ties the racing knot that rewards a second, well-timed kick. Has found a petition asking for one night a year when the two seas touch.',
  home='lowerBell', group='bell', voice='Measurements, threads, fit.',
  wants='Her shuttle back from the cat.', knows='Who signed the petition: households on both sides.',
  lines=[['Inez', 'Kick again as the blue loop closes. The second stroke will carry you farther and feed your Bell.'],
         ['The petition', 'One night of every year, let the two seas touch. We will take our chances with the houses.']])
person('mara', 'Mara', 'The sailor who came home', 'built', '0.5', 'mara',
  'Went down with the bell thirty years ago and stepped back through the sea still thirty-two. Appears at the table after supper is served.',
  home='lowerBell', group='bell', voice='Brisk, amused, a little out of date.',
  wants='Her good boots.', knows='That there are two seas, and the way through.',
  lines=[['Mara', 'Alma. What on earth have you done to your hair?'],
         ['Mara', 'Show my boy the way I came. Step off the last post. You’ll come up under the Procession.']])
person('sardine', 'Sardine', 'A cat with a brass collar', 'built', '0.5', None,
  'Stole Inez’s weaving shuttle. Trade her a sprat from the nets and she gives it back. Scratching her ears heals you.',
  home='liria', group='bell', lines=[['A brass collar', 'SARDINE. If found, feed one small fish. Return to Nico only if she insists.']])
person('lio', 'Lio', 'Night baker on the watch', 'built', '0.7', 'watch',
  'Sentry at post 0 in the Salt Pans. His mother has gone into labour; the red tin means come home. If he leaves, Paz walks both beats, and Lio gives you the key to the baker’s stair.',
  home='saltPans', group='fort', voice='Ovens, crust, sound.',
  wants='To get the bread out.', knows='The bakers’ stair over the scales.',
  lines=[['Lio', 'Every last one. We’re calling her Rosa.'],
         ['Lio', 'Paz came in with the marks of a rope on her wrists. I cut the bread for her.']])
person('paz', 'Paz', 'Sentry, Lio’s partner', 'built', '0.7', 'watch',
  'Post 2 in the Salt Pans. Changes beats with Lio at the blue crate. Covers for him when the tin comes. Takes the heel of the loaf.',
  home='saltPans', group='fort', lines=[['Paz', 'Go. I’ll walk both.']])
person('watch', 'The Salt Watch', 'Ten sentries and two reserves', 'built', '0.6', 'watch',
  'Salt Pans: Lio, Serra, Paz, Vela, Galo. Weigh House: Otto, Anza, Miro, Sima and the captain. They know a location, not a player: they hear landings, search the last place they saw you, free prisoners and call reserves.',
  home='saltPans', group='fort', voice='Clipped duty talk with private lives leaking in.')
person('captain', 'The Captain of Salt', 'Commander of the Weigh House', 'built', '0.6', 'captain',
  'A disciplined, regal fencer with a silver braid and a plumed parade helm. Her whistle takes 1.19 seconds; begin your hold in the surf or cut the line.',
  home='weighHouse', group='fort', tier='lieutenant',
  arc='Proposal: spared, she drills you in the yard on her schedule; killed, you get her saber.')
person('addressee', 'The Addressee', 'Clerk of the Dead Letter Office', 'built', '0.3', 'addressee',
  'Has been signing Vesper’s name to the hotel’s list of the missing. An officer of the place; the lie has lasted long enough that people live by it.',
  home='office', group='office', tier='lieutenant', voice='Bureaucratic, courteous, unanswerable.',
  lines=[['The Addressee', 'I signed his name. Would you have preferred to know how far the stairs went on?']])
person('room506', 'Room 506', 'The former proprietor', 'built', '0.1', None,
  'The hotel room that talks. It knows everyone’s boots and everyone’s mother.',
  home='miramar', group='heroes',
  lines=[['Room 506', 'Try the inner lock on the right. Your mother never learned to pick that one.']])
person('person', 'The person', 'Uncast · Celia’s someone', 'direction', '', None,
  'Someone worth knowing, possibly close family, whom the player grows fond of through time and shared play. Something happens and they die; only then does Celia face the bargain. Working preference: a sibling who teaches her a gesture.',
  group='heroes', home=None,
  arc='Proposal: the sibling keeps the town’s time and rings the watches from the belfry. The player hears them every half hour; when they die, the bells go wrong.',
  needs=['A standing engagement that has nothing to do with the hero', 'A competence to admire', 'A vice with a real consequence',
         'A joke that improves on the second hearing', 'An argument in which they are right', 'A decision Celia cannot overrule'])
person('correspondent', 'The correspondent', 'Uncast · Silvio’s, known only by letter', 'proposal', '', None,
  'Someone on the other surface Silvio has only read, never met, through letters that pass through the Dead Letter Office. For Celia, sparing Vesper costs someone she has touched; for Silvio, killing Vesper is the only way to meet someone he has only read.',
  group='heroes', home='office')

FOES = [
  {'id': 'warden', 'name': 'Wardens', 'tier': 'ordinary', 'sprite': 'warden', 'text': 'Shielded swordsmen of the Arcade. A charged shot pierces the shield; a dash cancels into a counter.'},
  {'id': 'moth', 'name': 'Wax moths', 'tier': 'ordinary', 'sprite': 'moth', 'text': 'Masked moths that throw darts. Can drop wax rounds that strengthen the pistol. Proposal: drawn to lanterns.'},
  {'id': 'pike', 'name': 'Pikes', 'tier': 'ordinary', 'sprite': 'pike', 'text': 'Skeletal fish of the deep galleries. Can leave a scale that shortens dash recovery.'},
  {'id': 'ray', 'name': 'Rays', 'tier': 'ordinary', 'sprite': 'ray', 'text': 'Red rays that ride the current and spit darts.'},
  {'id': 'cantor', 'name': 'The Cantor', 'tier': 'lesser boss', 'sprite': 'cantor', 'text': 'The Seventh Floor’s guardian in the lower cistern. Dash through its charge; strike when it rests; ring the Bell to break its shell.'},
  {'id': 'regent', 'name': 'The Regent of Glass', 'tier': 'lieutenant', 'sprite': 'regent', 'text': 'The Long Arcade’s last stage, and every fifth wave of Night Watch. Its crown is hollow and holds a slip from the Miramar’s cloakroom.'},
]
for f in FOES: f.update({'kind': 'foe', 'status': 'built'})

# ---------------------------------------------------------------- relations
REL = [
  ['nico', 'mara', 'kin', 'Her son'],
  ['alma', 'nico', 'kin', 'His aunt'],
  ['alma', 'mara', 'kin', 'Family'],
  ['inez', 'mara', 'care', 'Made the skirt she still wears'],
  ['sardine', 'inez', 'debt', 'Stole her shuttle'],
  ['sardine', 'nico', 'care', '“Tell her I waited”'],
  ['lio', 'paz', 'work', 'Partners at the blue crate'],
  ['alma', 'lio', 'care', 'Sends the red tin'],
  ['captain', 'watch', 'work', 'Commands the Weigh House'],
  ['addressee', 'vesper', 'contract', 'Signs his name'],
  ['silvio', 'celia', 'debt', 'Hid her Bell suit, signed her name'],
  ['silvio', 'room506', 'kin', '“Well, Mother”'],
  ['celia', 'nico', 'care', '“You’ve still got the good boots”'],
  ['silvio', 'nico', 'care', 'Grew up together'],
  ['mara', 'vesper', 'contract', 'Stepped through the sea'],
  ['person', 'celia', 'kin', 'Close family (direction)'],
  ['correspondent', 'silvio', 'letters', 'Letters only (proposal)'],
  ['alma', 'vesper', 'contract', 'Knows the old contract'],
  ['inez', 'vesper', 'contract', 'Holds the petition'],
]

# ---------------------------------------------------------------- gods
GODS = [
  {'id': 'vesper', 'name': 'Vesper', 'param': 'Coupling', 'status': 'direction',
   'what': 'Holds the two surfaces of the sea apart.',
   'text': 'A head the size of a mountain range in the outer sea, eyes closed, a city on the eyelid. The Addressee has been signing his name. Seen at the last post when the tide turns; his fight and the choice are deliberately deferred.',
   'art': 'vesper-face', 'home': 'shore', 'v': '0.5',
   'lines': [['Vesper', 'The drowned live on the other side of his eyelid. In a window on the lash, someone tips a pan of water into the street.']],
   'paramNote': 'Proposal: Vesper is the coupling between the two surfaces, the same setting under kill or spare with opposite signs.',
   'kill': {'gift': 'A permanent, devastating destructive ability (direction). Proposal: tear the surface anywhere: drop a sea through a fort, swim up out of a floor.',
            'cost': 'A world-changing cost (direction). Proposal: nothing holds the surfaces apart; tides arrive from below; double-claimed houses become doubly occupied.',
            'fx': {'stealth': 'Floods from below wash out cover and alarms alike', 'economy': 'Two towns compete for one set of houses and goods',
                   'traversal': 'Breach anywhere, at a cost to whoever lives there', 'households': 'Two families in one kitchen', 'combat': 'Devastating; catastrophic to use where people live'}},
   'spare': {'gift': 'A permanent, profoundly valuable gift outside destructive combat (direction). Candidate: the right to let two places share a doorway; the player chooses where it opens.',
             'cost': 'A sacrifice. Drafts: Celia forgets the person, or everyone else does. The price must be intelligible before commitment.',
             'fx': {'stealth': 'Doorways become routes the watch has never seen', 'economy': 'Trade and work cross for an evening, then go home',
                    'traversal': 'A few doors, placed by you', 'households': 'Wildflowers open across him; the change reaches tables as well as the horizon', 'combat': 'No new weapon'}},
   'regions': ['shore', 'liria', 'lowerBell', 'undertow', 'ossuary', 'office', 'shaft', 'mailroom']},
  {'id': 'tide', 'name': 'A god of tides', 'param': 'Periodicity', 'status': 'proposal',
   'what': 'Keeps the sea moving on its schedule.',
   'kill': {'gift': 'Set the tide by hand: flood a yard, drain a gallery.',
            'cost': 'The sea goes still.',
            'fx': {'stealth': 'No surf: the fort’s 9.6-second cover is gone', 'economy': 'Fishing fails; Nico’s routes dry up',
                   'traversal': 'Water levels are yours to set, and stay where you leave them', 'households': 'No tide at the last post; the cup has nothing to catch', 'combat': 'Drown a room'}},
   'spare': {'gift': 'Hold a tide for a watch: a festival harbour stays high, a low road stays open.',
             'cost': 'To decide.',
             'fx': {'stealth': 'Surf on request', 'economy': 'Boats keep their schedules', 'traversal': 'One held tide per watch',
                    'households': 'The tide turns on time for supper', 'combat': 'None'}},
   'regions': ['shore', 'saltPans', 'weighHouse', 'liria', 'undertow', 'ossuary', 'lowerBell']},
  {'id': 'salt', 'name': 'A god of salt', 'param': 'Preservation', 'status': 'proposal',
   'what': 'Makes things keep: food, letters, the toll.',
   'kill': {'gift': 'Unmake what is kept: dissolve salt walls, rust a garrison’s arms.',
            'cost': 'Nothing keeps.',
            'fx': {'stealth': 'Salt-crusted fort walls crumble into new routes', 'economy': 'The toll economy collapses; the charter is worthless',
                   'traversal': 'Salt pans become marsh', 'households': 'Bread spoils by evening; letters fade within the week', 'combat': 'Armour and blades corrode'}},
   'spare': {'gift': 'What you salt keeps: a meal carried for days, a hearth that stays warm while you are away.',
             'cost': 'To decide.',
             'fx': {'stealth': 'None', 'economy': 'Stores last; prices steady', 'traversal': 'Provisions for long excursions',
                    'households': 'Every table can feed a guest', 'combat': 'None'}},
   'regions': ['saltPans', 'weighHouse', 'liria', 'lowerBell', 'office']},
  {'id': 'glass', 'name': 'A god of glass', 'param': 'Visibility', 'status': 'proposal',
   'what': 'Decides how far light reaches and what it shows.',
   'kill': {'gift': 'Shatter light: blind a room.',
            'cost': 'Light stops reaching as far.',
            'fx': {'stealth': 'Guards see less, and so do you', 'economy': 'Lantern oil becomes precious',
                   'traversal': 'Dark rooms need sound to cross', 'households': 'Windows dim on both surfaces', 'combat': 'Tells lose their light channel'}},
   'spare': {'gift': 'A window: look into any room you have stood in, live.',
             'cost': 'To decide.',
             'fx': {'stealth': 'Scout a yard before you enter', 'economy': 'None', 'traversal': 'Knowledge gates open earlier',
                    'households': 'You can see who is home', 'combat': 'None'}},
   'regions': ['throne', 'crown', 'organ', 'atrium', 'viaduct']},
  {'id': 'unknown', 'name': 'A god not yet imagined', 'param': '?', 'status': 'proposal',
   'what': 'The fifth slot. Every god embodies a force whose loss remakes everyday life.',
   'kill': {'gift': '?', 'cost': '?', 'fx': {}}, 'spare': {'gift': '?', 'cost': '?', 'fx': {}}, 'regions': []},
]
for g in GODS: g['kind'] = 'god'
SYSTEMS = [['stealth', 'Stealth'], ['economy', 'Economy'], ['traversal', 'Traversal'], ['households', 'Households'], ['combat', 'Combat']]

# ---------------------------------------------------------------- ledger of mechanics
# m, a, o: how much each touches matter, attention and obligation (they sum to 1).
L = []
def mech(id, name, status, v, m, a, o, text, **k):
  d = {'id': id, 'kind': 'mech', 'name': name, 'status': status, 'v': v, 'm': m, 'a': a, 'o': o, 'text': text}
  d.update(k); L.append(d)

mech('coin', 'Toss a coin', 'built', '0.6', .3, .5, .2, 'One gold lands somewhere and a guard turns to look. A second coin within eight seconds makes the same guard suspicious. Spent coins stay spent.', where=['saltPans', 'weighHouse'], teacher=None)
mech('cup', 'The chipped cup', 'built', '0.5', .5, .15, .35, 'Catch a current underwater and carry it through doors and saves; pour it to push a swimmer, a dart or a guard; throw it to douse a lantern. It is Mara’s cup, and setting it at the table is how supper begins.', where=['lowerBell', 'shore', 'saltPans', 'undertow'], teacher='alma')
mech('tin', 'The red tin', 'built', '0.7', .2, .3, .5, 'Send the tin down the cable and Lio goes home to his mother’s labour; Paz covers his beat and the watch thins. A stealth problem solved by obligation, paid back in a shortcut.', where=['saltPans', 'liria'], teacher='alma')
mech('watchai', 'The watch hears and searches', 'built', '0.6', .2, .7, .1, 'Guards know a location, not a player. They investigate noises, search the last place they saw you, find and free prisoners, fire through gaps and call one reserve per yard.', where=['saltPans', 'weighHouse'])
mech('grip', 'Sneak, grip and drag', 'built', '0.6', .4, .5, .1, 'Hold Down to sneak, hold Use from behind or above to subdue, pull back to drag a prisoner behind the blue crates. A witness can see the struggle.', where=['saltPans', 'weighHouse'])
mech('surf', 'Surf covers sound', 'built', '0.6', .6, .4, 0, 'For 2.5 seconds of every 9.6 the surf masks most movement. Proposal: let it mask the guards’ tells too.', where=['saltPans'])
mech('douse', 'Douse a lantern', 'built', '0.6', .5, .5, 0, 'Throw a current at a lamp and its reach drops to 91 pixels. Hearing still works.', where=['saltPans', 'weighHouse'])
mech('cutline', 'Cut the alarm line', 'built', '0.6', .45, .45, .1, 'Sever the cord above the scales and no reserve can be called from that yard.', where=['weighHouse'])
mech('toll', 'The Bell suit’s Toll', 'built', '0.1', .8, .2, 0, 'Ring at full charge to clear a room. Proposal: make it loud; the watch hears an alarm and the town hears the hour.', where=['miramar', 'viaduct'])
mech('deflect', 'Return a dart', 'built', '0.2', .75, .25, 0, 'Catch a red dart with any saber cut to send it back. The Pelican Eye turns three returns into a heart.', where=['viaduct', 'mailroom', 'office'])
mech('charge', 'Charged shot and free aim', 'built', '0.4', .9, .1, 0, 'Aim with the mouse or right stick; hold to charge, release to pierce a shield. Recoil can carry you underwater.', where=['viaduct', 'shaft'])
mech('swim', 'Glide, brake, kick, breach', 'built', '0.4', .95, .05, 0, 'Inertia under water: let go to glide, pull back to brake, kick along a heading, vault out of the surface.', where=['undertow', 'ossuary', 'shaft', 'mailroom'])
mech('knot', 'The racing knot', 'built', '0.5', .7, 0, .3, 'A second kick 0.32–0.54 seconds after the first adds thrust, a vortex pair and Bell power. Inez ties it; her daughters raced the packet boats with it.', where=['lowerBell'], teacher='inez')
mech('wallkick', 'Wall kicks', 'built', '0.3', .9, 0, .1, 'Courier boots kick off gold walls; the white mantle lets you kick off the Arcade’s outer walls.', where=['shaft', 'office'])
mech('net', 'A share in Nico’s net', 'built', '0.5', .2, .1, .7, 'Pay 12 G; Nico pays 9 G for each newly cleared stretch, 18 under the fleet charter. Exploration opens trade routes.', where=['liria'], teacher='nico')
mech('charter', 'The salt charter', 'built', '0.6', .1, .2, .7, 'Secure both yards and choose who sets the price of salt. The fleet doubles Nico’s dividend; the kitchen’s ration absorbs a first wound.', where=['weighHouse'])
mech('letters', 'Returning letters', 'built', '0.3', .2, .2, .6, 'Each letter cut back to the Addressee pays 8 G once and changes the ending.', where=['office'])
mech('freight', 'The freight shortcut', 'built', '0.4', .6, 0, .4, 'Deliver the last prayer and the freight lift joins the mailroom to the Gunsmith both ways.', where=['mailroom', 'emporium'])
mech('stairkey', 'The baker’s stair key', 'built', '0.7', .4, .1, .5, 'Lio’s thanks: a stair over the scales that skips the Salt Pans.', where=['liria', 'weighHouse'], teacher='lio')
mech('climb', 'Climbing brass', 'built', '0.7', .9, .1, 0, 'Up climbs the brass rails in ten pulls; Jump kicks away.', where=['saltPans'])
mech('pursuit', 'Pursuit up the ladders', 'built', '0.7', .4, .6, 0, 'One roving pursuer per yard follows you up the rope ladders; the others hold their posts and give covering fire.', where=['saltPans', 'weighHouse'])
mech('lockpick', 'Lockpicking', 'built', '0.1', .8, .2, 0, 'Set the pins of the safe in Room 506.', where=['miramar'])
mech('shop', 'The Gunsmith’s counter', 'built', '0.2', .5, 0, .5, 'Saber upgrade, a faster spring, toll rights that pay 6 G for saber kills.', where=['emporium'])
mech('fork', 'The two tuning forks', 'built', '0.2', .85, 0, .15, 'High fork: a split round from every charged shot. Low fork: the dash cuts. There is a wedding date scratched into the silver.', where=['aviary', 'ossuary'])
# Proposals from the chart-room conversation
mech('hearth', 'Hearths are the save system', 'proposal', '', .2, .2, .6, 'Save only where someone feeds you. A hearth is a person with a schedule; harm people and hearths close, spare them and they open.', where=['lowerBell', 'liria', 'saltPans'])
mech('bells', 'The ship’s bells clock', 'proposal', '', .1, .6, .3, 'A stroke every half hour, eight bells to close a four-hour watch. Schedules you learn by ear.', where=['belfry', 'liria'])
mech('listen', 'Eavesdropping', 'proposal', '', .2, .8, 0, 'Creep close, listen at a vent, a pipe, a bell mouth. Information as loot; the listening-pipe experiment’s real home.', where=['saltPans', 'office'])
mech('logbook', 'The logbook', 'proposal', '', 0, .8, .2, 'Discoveries and overheard lines in the hero’s voice, never instructions. After the bargain it holds entries about a stranger.')
mech('lines', 'High, middle and low lines', 'proposal', '', .6, .4, 0, 'The saber uses the aim stick to pick a line; enemies guard one; a parry on the matching line ripostes.')
mech('mercy', 'Mercy teaches, killing arms', 'proposal', '', .1, .2, .7, 'Spare the Captain and she drills you on her schedule (technique, permanent); kill her and take her saber (gear, losable).', where=['weighHouse'])
mech('gossip', 'The watch learns and talks', 'proposal', '', 0, .8, .2, 'Tricks stop working on the same sentry, and spread at the shift change.', where=['saltPans'])
mech('mail', 'Facts travel by mail', 'proposal', '', .1, .45, .45, 'Deliver, delay, read or forge a letter and a district knows something different.', where=['office', 'shaft', 'mailroom'])
mech('money', 'Money is attention you can throw', 'proposal', '', 0, .5, .5, 'One gold turns one guard; twenty thousand buys schedules: a watch sent home, a festival, a ferry line, wages.')
mech('sash', 'Charms tied to the sash', 'proposal', '', .5, 0, .5, 'A build limit you can see: so many knots; Inez can lengthen it.', teacher='inez')
mech('params', 'Gods are the world’s settings', 'proposal', '', .34, .33, .33, 'A god’s fate changes one world-wide setting that flows through every system.')

# ---------------------------------------------------------------- the arc (hours of a first playthrough)
LANES = [['acts', 'Story'], ['celia', 'Celia'], ['silvio', 'Silvio'], ['person', 'The person'], ['bosses', 'Gods and bosses'], ['world', 'The world'], ['look', 'Look']]
B = []
def beat(id, lane, t, title, status, text, d=0, **k):
  e = {'id': id, 'kind': 'beat', 'lane': lane, 't': t, 'd': d, 'name': title, 'status': status, 'text': text}
  e.update(k); B.append(e)

beat('act1', 'acts', 0, 'Act I · Santa Liria and the fort', 'proposal', 'The settled first hours: town, fort, the Arcade, the Shaft. Most of what exists today lives here.', d=4)
beat('act2', 'acts', 4, 'Act II · the open middle', 'proposal', 'Regions in any order; the person’s arc deepens; two gods.', d=3.5)
beat('bargain', 'acts', 7.5, 'The bargain', 'direction', 'Something happens and the person dies. Only then does Celia face the decision.', d=0.5)
beat('act3', 'acts', 8, 'Act III · the other surface', 'proposal', 'Same geography from the other side of the water, coupled the way the bargain decided.', d=4.5)
beat('coda', 'acts', 12.5, 'Coda', 'proposal', 'Back to the table.', d=1.5)

beat('c-open', 'celia', 0, 'Following the person', 'proposal', 'Open on the person, not the threat: the movement tutorial is following them over roofs and through the harbour, with no text.')
beat('c-town', 'celia', 0.3, 'A cup of seawater', 'built', 'Alma needs seawater in the chipped cup and no other. Nico needs a net. The cat has Inez’s shuttle.', v='0.5', region='liria')
beat('c-post', 'celia', 0.8, 'The last post', 'built', 'Lift the cup when the water holds still. The score falls away and Vesper is there. End the first hour on a question.', v='0.5', region='shore')
beat('c-fort', 'celia', 1.3, 'Fort Serein', 'built', 'Ten sentries, two yards, a way through without confronting anyone, and the charter.', v='0.6', region='saltPans')
beat('c-tin', 'celia', 1.9, 'The red tin', 'built', 'Send the tin; Lio goes home; Rosa is born; the baker’s stair opens.', v='0.7', region='liria')
beat('c-arcade', 'celia', 2.3, 'The Long Arcade', 'built', 'Viaduct, Orpheum, the high and low forks.', v='0.2', region='viaduct')
beat('c-shaft', 'celia', 2.9, 'The Service Shaft', 'built', 'The courier’s postbag, the climb, the Addressee, the last prayer.', v='0.3', region='office')
beat('c-supper', 'celia', 3.4, 'The fourth spoon', 'built', 'Supper is served; Mara comes home; the sea passage opens.', v='0.5', region='lowerBell')
beat('c-middle', 'celia', 4.6, 'New regions, any order', 'proposal', 'Depth before geography: each region visited in several states of the world.', d=2.4)
beat('c-bargain', 'celia', 7.5, 'Kill or spare Vesper', 'direction', 'Kill: a permanent destructive ability, a world-changing cost. Spare by sacrifice: a permanent gift outside combat; wildflowers open across him.', region='shore')
beat('c-gesture', 'celia', 8.6, 'Someone names the gesture', 'direction', 'After the bargain the control still works. Someone notices it, calls it by the sibling’s name and asks who taught her. Give the player time to try it first.')
beat('c-other', 'celia', 9.4, 'The other Santa Liria', 'direction', 'A walkable street on the far surface; homes on both shores; someone who benefits and someone who pays on either path.', d=2.6)

beat('s-506', 'silvio', 0, 'Room 506', 'built', 'The stolen wrapper and his father’s last letter. (Separate route today.)', v='0.1', region='miramar')
beat('s-letter', 'silvio', 1.6, 'The first dead letter', 'proposal', 'A letter for Silvio arrives through the dead-letter system from someone on the other surface.')
beat('s-office', 'silvio', 2.9, 'Letters returned', 'built', 'Every letter cut back to the Addressee pays once and changes the ending.', v='0.3', region='office')
beat('s-choice', 'silvio', 7.5, 'A different decision', 'direction', 'Silvio’s authored relationship to the same crisis leaves room for a different choice.')
beat('s-forget', 'silvio', 8.2, 'Everyone else forgets', 'proposal', 'Silvio’s draft: the town forgets, and he is the only witness left to prove a life with paper.')

beat('p-meet', 'person', 0.05, 'Introduced', 'proposal', 'Present from the first minutes, in play rather than cutscene.')
beat('p-engage', 'person', 1.2, 'A standing engagement', 'direction', 'Something they keep that has nothing to do with the hero. Help once, miss it once, find them keeping it without you. Proposal: ringing the watches.')
beat('p-teach1', 'person', 2.6, 'Teaches the gesture', 'direction', 'A useful gesture learned during play, practised everywhere afterwards.')
beat('p-argue', 'person', 4.3, 'An argument they win', 'direction', 'An argument in which they are right.')
beat('p-decide', 'person', 5.4, 'A decision Celia can’t overrule', 'direction', 'They choose, and she has to live with it.')
beat('p-teach2', 'person', 6.3, 'The gesture refined', 'proposal', 'A second lesson; the move list names it after them.')
beat('p-death', 'person', 7.3, 'They die', 'direction', 'Something happens and they die. No resurrection loophole has been settled either way.')
beat('p-after', 'person', 7.8, 'Absence; the gesture remains', 'direction', 'The world can still tell her who they were. The hands remember.', d=4.6)

beat('b-captain', 'bosses', 1.5, 'Captain of Salt', 'built', 'Lieutenant of the fort.', v='0.6', region='weighHouse')
beat('b-addressee', 'bosses', 3.0, 'The Addressee', 'built', 'Vesper’s officer.', v='0.3', region='office')
beat('b-regent', 'bosses', 3.7, 'Regent of Glass', 'built', 'Lieutenant.', v='0.2', region='throne')
beat('b-god1', 'bosses', 4.0, 'The first god', 'proposal', 'A rehearsal of the choice at survivable scale: sparing costs you, killing costs the world.')
beat('b-god2', 'bosses', 6.2, 'The second god', 'proposal', '')
beat('b-vesper', 'bosses', 7.5, 'Vesper', 'direction', 'The god who holds the surfaces apart.', region='shore')
beat('b-god4', 'bosses', 10.4, 'The fourth god', 'proposal', '')
beat('b-god5', 'bosses', 12.4, 'The fifth god', 'proposal', '')

beat('w-hearth', 'world', 0.3, 'Hearths and the bells', 'proposal', 'Saving where someone feeds you; time you learn by ear.')
beat('w-net', 'world', 0.7, 'A share in the net', 'built', 'Exploration becomes trade routes.', v='0.5', region='liria')
beat('w-charter', 'world', 1.6, 'Who sets the price of salt', 'built', 'Fleet or kitchen.', v='0.6', region='weighHouse')
beat('w-freight', 'world', 3.1, 'Freight lift', 'built', 'A two-way shortcut after the last prayer.', v='0.4', region='mailroom')
beat('w-param1', 'world', 4.1, 'First world-wide change', 'proposal', 'The first god’s fate changes a setting every region feels.')
beat('w-coupling', 'world', 8.0, 'The coupling regime', 'proposal', 'Violent merging or placed doorways, decided by the bargain.', d=4.5)

beat('l-2d', 'look', 0, 'Amiga 2D', 'direction', 'Original pixel painting, tracker music, copper skies.', d=7.5)
beat('l-planes', 'look', 8, '2.5D depth planes', 'direction', 'Proposal: unfolded by a god’s fate; the painted stairs become walkable.', d=3)
beat('l-3d', 'look', 11, '3D elements', 'direction', 'True 3D where it enables an experience.', d=3)

# ---------------------------------------------------------------- roadmap (proposal)
ROADMAP = [
  {'id': 'r1', 'name': '0.7–0.9 · the settled hour', 'status': 'proposal',
   'build': 'Bells and clock, hearth saves with suspend, the logbook, warning cues on the Salt Watch, a lines prototype, default play without hint text, LDtk rooms, the simulation/drawing split, seeded randomness, save export.',
   'content': 'Santa Liria, the fort and one real Metroidvania district (25–30 cells, vertical, looping), with the person introduced.',
   'gate': 'Three to five people who haven’t read the README play an hour, can name two townspeople and one thing they mean to go back for, nobody quits confused in the first twenty minutes, and they die often and blame themselves.'},
  {'id': 'r2', 'name': '1.0 · the first god', 'status': 'proposal',
   'build': 'Kill and spare, a world-wide change flowing through the systems, the first lessons from the person.', 'content': '',
   'gate': 'Playtesters describe what changed in town without being asked.'},
  {'id': 'r3', 'name': '1.x · the open middle', 'status': 'proposal',
   'build': 'Two or three regions in any order, teachers, trade routes, Silvio’s letters, a WebGL renderer and the first depth plane.', 'content': '', 'gate': ''},
  {'id': 'r4', 'name': '2.0 · the bargain and the crossing', 'status': 'proposal',
   'build': 'The death, the choice, the other surface, stepping between depth planes.', 'content': '', 'gate': ''},
  {'id': 'r5', 'name': '2.x · the other surface', 'status': 'proposal', 'build': 'The remaining gods and 3D elements.', 'content': '', 'gate': ''},
  {'id': 'r6', 'name': '3.0 · finishing', 'status': 'proposal', 'build': 'Cinematic passes, music, accessibility, the desktop release.', 'content': '', 'gate': ''},
]

DECIDED = [
  'Depth before additional geography.',
  'The death and the bargain are not part of the current playable chapter; protect the time it takes to love them.',
  'Killing Vesper confers a permanent, devastating destructive ability with a world-changing cost; sparing him by sacrifice confers a permanent gift outside destructive combat.',
  'Hard by default: learn the game with limited hand-holding; the systems should be intuitive and reward learning.',
  'Symphony of the Night length, with Amiga aesthetics, then 2.5D depth planes and 3D elements.',
  'Nothing separate from anything else: journey, exploration, RPG and simulation, a living world and an economy as one game.',
]

data = {'meta': META, 'status': STATUS, 'releases': RELEASES, 'regions': R, 'horizon': HORIZON, 'routes': ROUTES,
        'cast': C, 'foes': FOES, 'relations': REL, 'gods': GODS, 'systems': SYSTEMS, 'ledger': L,
        'lanes': LANES, 'beats': B, 'roadmap': ROADMAP, 'decided': DECIDED}
json.dump(data, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print('regions', len(R), 'cast', len(C), 'gods', len(GODS), 'ledger', len(L), 'beats', len(B))
