#!/usr/bin/env python3
"""Assemble a single read-only director's edition. Treat the PR as data only."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Editorial snapshot. Review this short shelf at each release. Never promote a
# claim just because a status column in the historical chart says "built".
def collect(source):
    pages = {}
    def add(key, shelf, section, name, lead='', rows=(), refs=(), tag=''):
        if key in pages:
            raise ValueError(f'duplicate entry {key}')
        pages[key] = dict(id=key, shelf=shelf, group=section, name=name,
                          lead=lead, rows=list(rows), refs=list(refs), tag=tag)
        return pages[key]

    # Keep the numbered campaign in order. The group is deliberately
    # independent of the release title so a title search finds one guide.
    campaign = 'First Light guide'
    add('start', 0, campaign, 'Under the salt road',
        'The road is empty for a moment. Wait for the runner, or take the controls at once.',
        [('The controller', 'Click the left stick on the title or map to check the buttons. A jumps. LB or Y catches a vine. If A lights up Use, choose Learn face buttons with Menu. Press and release A, B, X and Y in order.'),
         ('Under the bridge', 'Walk east. Press E at the step by the first pier before looking for Tesa on the roofs. Listen for the part of the story the other person remembers.'),
         ('Above the ford', 'Hold toward a bough as you descend. Hold in to climb, jump to kick away or press Down to let go. On the roofs add Up to reach a little farther. Take the comb from the last high bough to Alma. Try climbing with wax and without.'),
         ('Beyond the bell', 'Descend to the lowest street. Where is the laundry going? Look for a freight cage half way along the road.'),
         ('Reading this edition', 'The playable guide follows version 0.26. The First Light cards record questions for the next run. The PR archive preserves Claude’s earlier geography, cast and story drafts. Its source is an unmerged proposal based on 0.7.')],
        ['home-waters', 'round', 'pearl', 'arsenal', 'lido', 'high-windows', 'blue-hour', 'loftway', 'harps', 'kites', 'flight', 'falls', 'form', 'pace', 'wild', 'mill', 'bout', 'crossing', 'ridge', 'school', 'choices'])
    add('blue-hour', 0, campaign, 'Blue Hour',
        'The shift ends. You have seen Paz at work. Do you know which light in Santa Liria is hers?',
        [('Walk Home', 'From First Light press Q on a keyboard or X on a controller for Walk Home. For the earlier visit to the Night Line, press F1 or click the right stick.'),
         ('Ten seconds to the bell', 'Follow Paz east. Look for the red gate at the head of the stair. Walk along Calle Lucero with her into Plaza de la Luna. Who else stops to talk?'),
         ('The Rose Yard', 'Stand by the fountain on Belén’s patio. Look through the arch and find the red pennant. Watch the rose long enough to see what else comes for it.'),
         ('Paz’s Kitchen', 'Knock at the blue door or get an invitation on the walk. There are two chairs by the table. Watch what Paz does with her time at home. Try calling at a different point in her evening.'),
         ('The Red Door', 'In your room, set a coin aside in the blue jar. Look out at the Lower Bell from the balcony. Put out your lamp and look again. You can catch your breath on the bed or sleep until just before the next shift ends.')],
        ['loftway', 'landing', 'crossing', 'mill', 'fl-wash'])
    add('loftway', 0, campaign, 'The Night Line',
        'Tomás is dead. His name still has a place on the wage roll. It keeps a roof over his family.',
        [('Upstairs', 'Cross the washing floor in the Mill of Small Hours. Look for the way up just before the staff lift. From First Light, click the right stick or press F1 and choose Resume to start here with your selected runner. Older Line saves open the same visit. The Lucero saves start at the time clock.'),
         ('The hooks', 'Leap for the first hook with LB or E held. Push into the swing and jump as the hook rises. Keep the grab button down for the second hook. What happens to the load if someone closes the sluice?'),
         ('Paz', 'Watch the forewoman’s light on the long middle walk. Hold Down before your boots meet the boards. Try timing a landing to the machinery. Or speak to Paz and ask her to look away.'),
         ('The clock', 'Before you pull the red handle, look on the high landing above it. Who gets paid if you sign your own name? Pick up the envelope at the upper east window and follow the cage down to the Sail Loft.')],
        ['blue-hour', 'mill', 'landing', 'gear', 'fl-wash'])
    add('harps', 0, campaign, 'The wind harps',
        'In certain weather you can hear the three galleries all the way down on the roofs. The first sounds very like a man whistling.',
        [('The old crossing', 'At the falls, the wool on the vines leads to the roofs. The leaves point somewhere else. Stand on the brass grate and hold Up. Once you can see the heron’s feet, steer right.'),
         ('The strings', 'Press E or Y on a gallery. Read the runner’s journal. Who used to whistle on the way home? Jump from the east lip. Let go of right and hold Up again in the next column of leaves. A long fall can still turn into a rise.'),
         ('Saint Elmo', 'The green pearl turns back at a touch of the blade. The two scarlet spines that follow will go straight through the same defence. Watch what the air does to them.'),
         ('The east stair', 'Sound Heron, Scallop and Sun in any order. Take the stair behind the sun. You can return from the ledge under the first roof. Look for the red pennant.'),
         ('The Storm reed', 'Charge the pistol. Leap and fire down and back. The brass tongue at your belt gives you one more push. Catch a vine or land to use it again.')],
        ['start', 'kites', 'flight', 'gear'])
    add('kites', 0, campaign, 'Lantern kites',
        'At dusk there is a light in the trees as bright as the lamps on the ferry. Then it folds its wings.',
        [('Catch', 'Run right from the hive. Hold E for the first long vine. Let go of E and jump as the boots start to rise. Keep running towards the first red bird.'),
         ('Cut', 'Tap X as you close the gap. Press it again after each of the first two hits. A clean rising cut carries the bird up with you. Stay on the same heading through the landing and jump again off the moss.'),
         ('Look below', 'A star over the head means you can spring off it. Tap Down and Dash together in the air. Hold Jump through the impact to fly higher. Let go of Down and tap Jump again at the crest. Hold E to catch the next vine.'),
         ('Stand clear', 'When the light in its throat flares, the bird has chosen its line. Move out of the way or dash through it in the air to recover a turn and a dash.'),
         ('The mirror', 'Bring down the four kites on the lower crossing. Try a heel strike with the pin and without. What can you reach now?')],
        ['start', 'flight', 'falls', 'gear'])
    add('flight', 0, campaign, 'The Wind Viaduct',
        'Somebody dragged a ladder all the way out here. Look up.',
        [('Climb', 'Hold E as you run at the vine tied with red wool. Keep holding Up to pull yourself onto the branch. The pause map shows the next few branches in profile.'),
         ('Gather speed', 'After the hive, run until you see gold at the heel. Jump, let go of Jump and press it again as you begin to level out. Try aiming back the way you came. A fast swing or a long fall can give you the same turn.'),
         ('Land', 'On a deep drop, tap Jump just before the ground. Compare a soft green crown with the stone pier beside it. Where would you land to reach the opposite shore?'),
         ('Look west', 'From the top of the first trees, go back towards the sea. What did somebody do once a year? Try this as the other runner.')],
        ['start', 'falls', 'form'])
    add('falls', 0, campaign, 'The red wool',
        'Someone went ahead with a ball of wool and a very good head for heights.',
        [('Before the tree', 'Hold E as you run up to the first long vine. Take your hands off the keys. You will swing for a while. Then try W to climb and S to slide down. The ground is close here.'),
         ('Through the wood', 'The tree bars the path. Climb the short root to its crown or jump at the lip and hold towards the wood until a knee comes up.'),
         ('At the falls', 'Run off the bank holding E. Push with the swing. Tap Space just as you start to rise. Keep E held for the next vine. Rest on the island. The current will put you back on the last bank if you fall.'),
         ('The long way home', 'Someone left a small thing high above the first stretch of water. Find it and see if Tesa knows whose it was.')],
        ['start', 'form', 'wild', 'ridge'])
    add('form', 0, campaign, 'At the high bank',
        'Someone has cut a step into the bank. The rain has taken half of it back.',
        [('The catch', 'Run under the first low branch. Jump back towards it. Keep pressing in as you fall. The hands take the weight first. The knee follows.'),
         ('The other bank', 'Try the same jump from the other side. Let go of the direction as the hands close. Jump away instead of climbing.'),
         ('A steady hand', 'On the viaduct, draw the tide pistol with 2. Walk away from a warden while sighting along the barrel with the right mouse button. Fire with the left.'),
         ('A look below', 'Walk off the end with Down held. Let the direction go when your feet swing free. Look for somewhere to put them. Jump away or climb back with Up.')],
        ['pace', 'wild', 'ridge'])
    add('pace', 0, campaign, 'Before you draw',
        'At the ford, try changing your mind halfway through a step.',
        [('The near bank', 'Hold T and walk east. Let go of T, turn back and come to a stop. Try taking off for the first low branch on the other foot.'),
         ('Crossed steel', 'At the title, N takes you straight to practice. Speak to Nelo with E. Tap X on contact to bring the blade back up. Two touches and another timely press earn the turn.'),
         ('A second beginning', 'Choose your runner. Enter starts again and R continues. The old slot survives until you save from the map for that same hero and route.'),
         ('Looking closely', 'Backquote switches between the two sets of poses while the game continues. F2 cycles display detail. Both leave your saved journey alone.')],
        ['start', 'wild', 'bout', 'school'])
    add('wild', 0, campaign, 'A quiet hand',
        'Run once. On the second morning, see how close you can get to the flash of blue by the waterfall.',
        [('Walk', 'Once the runner appears, hold T with a direction or ease the left stick forward. Stop a body length short of the kingfisher. Face it and wait. If it has flown, try the moss shelf. Let it leave when it pleases, or move away. Then open the journal.'),
         ('A longer look', 'Tesa stirs the martins when she goes past. Ring the bell and watch the pair above the stair. Below the roofs, see who comes to the window when the basket reaches the kitchen.'),
         ('At the window', 'Take the apron to Inez. Walk back to the Mill. Look for blue across the water.'),
         ('Another shore', 'When Vesper rises, count the flashes at the headland. Give the people across the water five seconds to answer.')],
        ['start', 'mill', 'ridge', 'landing'])
    add('mill', 0, campaign, 'Mill of Small Hours',
        'Through the arch, look for the pennant on the little ferry. Stand still there for a few seconds. Open the journal.',
        [('The washing floor', 'Ask Rosa about the wheel. Watch the basket and the direction of the water when you throw the brake. Ride the basket to the upper landing or enter the race and kick through the surface.'),
         ('The blue hem', 'Take the apron across the floor. Release the staff lift on the right to reach the Sail Loft. Inez works downstairs. Try her cuff against the wardens, then visit Rosa again.'),
         ('The next visit', 'Take the door by the window into the Fulling Room. To reach Paz, take the Night Line near the staff lift. The ferry follows the same clock here and in the windows of Santa Liria. Boarding takes place separately at the quay.')],
        ['loftway', 'bout', 'fl-wash', 'landing', 'gear', 'school'])
    add('bout', 0, campaign, 'Nelo and the chalk',
        'Nelo saved the score when they took the old roof down. Ask him whose hand made the marks.',
        [('Find him', 'Look just left of the high window in the Mill of Small Hours. Or choose a runner on the title screen and press N to rehearse. That visit stays outside your journey.'),
         ('Draw him out', 'Press E to speak, then choose Fence to three. Nelo can follow you onto the moving trestles. Let the floor move you into reach. Try changing the last cut in a string of three taps.'),
         ('Take the point', 'As the stick turns blue, cut at the same height. Watch his hands. Touch him again while his guard is open. Or run through with a dash and turn back as he goes by.'),
         ('Carry it home', 'The Shuttle Knot buys a little more time between grounded cuts. Wear it on the road. Beat Nelo or show him the cuff from Inez to take the stair back to Rosa. Ask for Second shift after your first win.')],
        ['mill', 'school', 'gear', 'fl-wash'])
    add('crossing', 0, campaign, 'The return crossing',
        'The smallest journey worth testing begins with a cat, a ferry and a pair of shoes.',
        [('Santa Liria', 'Start with Celia or Silvio. Meet Peanut, the brown tabby who used to be called Sardine in the old chart. Feed him and wait at the quay. Take the ferry to the Lower Bell. Try the crossing again without waiting for him.'),
         ('The Lower Bell', 'Look for Nera in the Sail Loft. Take her cork soles to Fort Serein. Land beside the same guard, then open Gear and take them off. Watch what the guard hears.'),
         ('At the arch', 'Can you recognise the boat again from the Mill?')],
        ['blue-hour', 'landing', 'fl-peanut', 'fl-cork', 'atlas', 'choices'])
    add('ridge', 0, campaign, 'The rain wheel',
        'Follow the Saltwood road to the Tile Sea, high above Santa Liria.',
        [('The ridge', 'Run west, jump, kick again and catch the wind. Carry the dash through the crossing. The timber drying balcony below the wheel catches fast returns.'),
         ('A second run', 'Try letting go early. Compare Celia and Silvio on the same route. Look down from the ridge again after visiting the streets below.')],
        ['fl-ridge', 'fl-framing', 'liria', 'wallkick'])
    add('landing', 0, campaign, 'Peanut and the Sail Loft',
        'Peanut has his own business in Santa Liria. The ferry connects the town to the Lower Bell.',
        [('The maker', 'Find the Sail Loft door beside Inez. Nera, the cobbler, charges 18 G for cork soles or 12 G with the red lace. She pays the difference if you find the lace later. These prices may change.'),
         ('Two fish', 'Read the brass collar. Speak to Peanut again, crouch beside him and let him try the tassel or the canvas fish. You can get up and walk away at any point. He knows the difference between the toy and a real sprat from the nets east of Nico.'),
         ('A passenger', 'Feed Peanut, wait at the quay and let him board. Across the water, follow him to Alma’s bowl. He steals a red lace from Inez before he waits for the boat home.'),
         ('Trade', 'Back one voyage with Baltasar. Collect once after the chosen route opens through the charter at Fort Serein, the Moth House or the Mouth of the Deep. Compare the return with Nico’s net.')],
        ['blue-hour', 'loftway', 'fl-peanut', 'fl-trade', 'gear', 'lowerBell', 'sardine', 'net'])
    add('gear', 0, campaign, 'The fitting mirror',
        'Open Gear with I in play, or from the map. On a controller press Start, then RB. On touch, tap Gear.',
        [('Look closely', 'Up and down select an item. Left and right switch between Gear and Pockets. X reads the reverse. E or the lower face button fits or stows a piece. Escape or B returns. Tap the glass to turn the figure.'),
         ('Combinations', 'Fit cork over felt. Put violet salt on a sunsteel blade. Stow the winged letter and compare a charged round with the split shot from the high fork. The travel kit and base weapons stay with you.'),
         ('History', 'The saber and pistol count their own finishing blows from 0.10 onward. Old saves begin with everything owned already fitted. Save at the map after making changes.')],
        ['fl-cork', 'fl-combat', 'knot', 'charge', 'fork', 'sash'])
    add('school', 0, campaign, 'Reading the blade',
        'Practise with the brass man in the Sounding House. A chain of three cuts can finish high, level or low.',
        [('In hand', 'Press 1 for a saber, 2 for a pistol and 3 to restore paired controls. In the first two grips, left mouse attacks and right mouse guards or sights. On a pad, click the left stick to cycle.'),
         ('Under pressure', 'Hold G or click and hold the right stick on dry ground facing the threat. Lower the guard to recover. A captain costs two studs. Dodge the black spine in the fan.'),
         ('Return fire', 'Look for the white pearl on a shot you can turn. The Moon catch lesson opens a second possibility against violet crescents.'),
         ('At the edge', 'Press B in play or use the pause map to switch between the original 4∶3 frame and a wide view. Repeat the same swing near the edge and watch the next windup.')],
        ['fl-combat', 'fl-framing', 'deflect', 'lines', 'viaduct'])

    add('high-windows', 0, campaign, 'High Windows',
        'One wire carries the weight of the lift and a whole evening’s dancing at the Lido.',
        [('From the plaza', 'In Plaza de la Luna, climb to the east balcony. Take the high stair to Calle del Aire. For a shorter visit, choose First Light on the title screen and press U.'),
         ('A familiar face', 'Look at the little enamel picture beside a name. See where it turns up again in a portrait. Which of your neighbours can you recognise by their mark?'),
         ('Up close', 'Take a second look at a shoe, a tile, a photograph and a dial. Which detail could you see from the street?'),
         ('The relay room', 'Climb above Calle del Aire. Meet Amparo, the electrician and Paz’s wife. Look at the two meters. What can you learn about the Lido from all the way up here?'),
         ('Going down', 'Try the lift. Back in the plaza, look up at the balcony where you started. What would you show somebody on their first night in town?')],
        ['blue-hour', 'loftway', 'landing', 'fl-regions', 'fl-framing'])

    add('lido', 0, campaign, 'The Lido',
        'On the quiet side of the door Simón holds his watch to his ear. On the other, you can feel the time through the soles of your boots.',
        [('Come in', 'Choose Go inside at the gate in Plaza de la Luna. The shell outside controls the big mirrors. A small flywheel keeps the band going even if the night chair needs the current.'),
         ('The heel plates', 'Stand to the left of Vera and Nando. Choose Dance. Tap Use on the beat. Leave space between steps if you like. After four good heels, talk to Vera. Try this with the other runner.'),
         ('The counter', 'Look at the edge of the captain’s coin. Before you risk the price of a drink, go to the far end of the bar. Watch what Elio puts in your hand.'),
         ('The last word', 'Speak to Simón again on your way out. Then go back to Elio. Whose evening have you changed?')],
        ['arsenal', 'high-windows', 'blue-hour', 'fl-dance'])
    add('arsenal', 0, campaign, 'The Arsenal',
        'There is a ship between the two piers and a street under the sea.',
        [('Gaspar’s line', 'In Plaza de la Luna, go east from the Lido and take the way down to the Arsenal. For a shorter visit, choose First Light and press H on the title screen. Watch the line go slack. What does Gaspar do when it tightens? Ask him about it before you dive.'),
         ('The fountains', 'Swim up the middle of a column of bubbles. Steer as you leave the water. Hold E or LB to catch a rope. Jump as the rope starts to rise. Can you reach the yard above the deck?'),
         ('Below the keel', 'Push down to swim against a pump. Cross under the hull. Keep going down until you can swim beneath the stone on the right. Look for a service door near the bottom.'),
         ('Above the keel', 'Two rakers guard the far pier. The return main past them leads back to the plaza. Check the foundry before you go.')],
        ['sixth', 'lido', 'school', 'fl-pumps'])
    add('sixth', 0, campaign, 'Sixth Lock',
        'The gate has a voice. You have to give the wheel a turn before you can hear it.',
        [('The spokes', 'Swim under the east pier of the Arsenal. Find the capstan by the oil lamp. Take up the slack, step away and try sounding the gate. The wheel stays where you left it.'),
         ('The brass', 'Try the wheel again and watch what your hands do. After the last turn, look for a street name on the lip of the strip. Go out through the round tunnel.'),
         ('At the piers', 'You can keep the strip or leave it with Gaspar. His copy will work in the proof lamp too. The foundry will give you a price. If you want the wire cage to run, let the lamp read the strip before you sell.'),
         ('The proof lamp', 'From Plaza de la Luna climb above the red door and follow Calle del Aire to the relay room. Look left for the little sun. Use E or Y to open the lamp. Shift the slide left or right. Press E or A to read.'),
         ('On the wire', 'Listen once with your eyes shut. Try again with the sound down and watch the needles. Where have you heard that rhythm before? You can take the cage back down to the chapel.')],
        ['arsenal', 'high-windows', 'fl-strip'])

    add('pearl', 0, campaign, 'The Pearl Diver',
        'What would you wear to the Lido if you had to swim home?',
        [('The dressing glass', 'During play press I to open Gear. On a controller, pause and press RB. Move one tab left to Armour or tap the tab. The tide will wait for you.'),
         ('Choosing clothes', 'Choose a row and press E or A to change it. Try on Silvio’s clothes for a night ashore. With Celia, choose a whole outfit or change the breastplate, cuffs, boots and silk separately. You keep the powers of the gear you earned.'),
         ('In motion', 'Press X to turn. On Armour, use Z or LB to see a walk, a run and a swim. Change the silk while Celia is running. Watch the ends of it as she turns.'),
         ('On the quay', 'Choose First Light and press H or LT to start at the Arsenal. Stand beside Gaspar for a moment. Watch Celia’s hands. When you’re ready, dive off the pier.')],
        ['arsenal', 'lido', 'sixth', 'school', 'fl-pumps'])

    add('home-waters', 0, campaign, 'Home Waters',
        'One light under the bell. How many places are set for supper?',
        [('On the quay', 'As Celia, press T or RB at the title. Go left to the little ferry. Stand still and hold Up. Look again after supper. Beyond the blue stairs, read the collar and offer Peanut your hand.'),
         ('A turn of silk', 'Wear Mother of pearl. Open Armour and go up to Shoulders to fit the Cormorant. It remembers the pin when you change clothes.'),
         ('Palm to brass', 'From First Light press H or LT for the Arsenal. Go right. Let go as the first palm touches the brass. Press Jump to spring off, reverse to step back, or go on over.'),
         ('The water’s edge', 'Stop near Gaspar and face the water with Up. Approach the edge holding Down. Drop from the grip, then turn back and swim up toward the same stone.'),
         ('On the way up', 'Swim down into the white bubbles and turn up. Steer over the yard as you breach. Catch a line with E or LB, climb, then jump back towards the water.')],
        ['round', 'arsenal', 'flight', 'fl-pumps'])

    add('round', 0, campaign, 'In the Round',
        'Watch the sailor’s hand after the second pull.',
        [('At the mirror', 'Press I and go left to Armour. Leave Silvio in his service coat a moment. Now turn with X. Find the sun and anchor between his shoulders. Try the same thing with Celia in the lion suit.'),
         ('A little way off', 'From First Light use H or LT. Run along the pier, then turn hard before the edge. Dive into the water to the right. Follow the line down as far as it goes.'),
         ('An answer', 'Take the western jet back onto the pier. Gaspar might see you come up if he has a hand to spare. Stand by him through a whole exchange. Listen for the short pair and the long reply.'),
         ('The second floor', 'Bring the cage to the window on Calle del Aire. Watch Nina before you knock. Come back after the business with the shoes. Where does she look between stitches?')],
        ['pearl', 'arsenal', 'high-windows', 'sixth'])

    add('choices', 1, 'Open questions', 'What does the sea remember?',
        'Tesa is Celia’s younger sister. Her fate remains open. The relationship needs ordinary time, even if no bargain ever follows.',
        [('The working direction', 'Vesper holds two surfaces apart. A destructive gift would carry a worldly cost. A sacrifice could bring a lasting gift outside combat, with wildflowers and life returning along his shores. These are story possibilities beyond this chapter.'),
         ('Still open', 'Who dies, if anyone? Who remembers? What choice belongs to Silvio alone? How many gods belong in this world, and whose lives would each of them change?'),
         ('A limit on the plan', 'Two engaging hours is the next design target. No total running time, release schedule, map size, price or exchange rate is settled.')],
        ['fl-vesper', 'fl-duration', 'person', 'silvio', 'vesper', 'h-folded'], 'Editorial note')
    cards = []
    for file in (ROOT / 'room/first-light').glob('*.md'):
        header, body = file.read_text(encoding='utf-8').split('\n---\n', 1)
        fields = dict(line.split(': ', 1) for line in header.splitlines()[1:] if line)
        cards.append((int(fields['order']), file.stem, fields, body.strip()))
    for order, key, card, body in sorted(cards):
        refs = [ref.split(':', 1)[-1] for ref in card['links'].split(', ')]
        label = {'open':'Playtest', 'leaning':'Trial', 'decided':'Design direction'}[card['col']]
        add(key, 1, 'First Light', card['title'], body.removeprefix('First Light · '),
            [('Subjects', card['tags'].capitalize()),
             ('Field note', 'Record the hero, watch, location and what you expected before the attempt. Describe what actually happened and what you would try next.')],
            refs, f'{order:02}  ·  {label}')

    book = json.loads(source.read_text(encoding='utf-8'))
    meta = book['meta']
    add('atlas', 2, 'Atlas', 'The two surfaces', meta['premise'],
        [('The older premise', meta['world']),
         ('A gap in the chart', 'The connection between Hotel Miramar and the coast was left open. The numbered ports below belong to the earlier map. Santa Liria has since gained the Tile Sea and the Sounding House.')],
        [r['id'] for r in book['regions']])
    add('principles', 2, 'Atlas', 'Early design principles', '', [('Draft', line) for line in book['decided']],
        ['choices', 'fl-duration'])
    lanes = dict(book['lanes'])
    systems = dict(book['systems'])
    for key, section in [('regions','Places'), ('cast','People'), ('foes','Enemies'),
                         ('gods','Gods'), ('horizon','Future landscapes'), ('ledger','Mechanics'),
                         ('beats','Story drafts'), ('roadmap','Early roadmap')]:
        for obj in book[key]:
            id_ = obj['id']
            title = obj['name'] if id_!='sardine' else 'Sardine  ·  Peanut'
            p = add(id_, 2, section, title, obj.get('text') or obj.get('what',''),
                    tag=lanes.get(obj.get('lane')) or obj.get('role', ''))
            rows, refs = p['rows'], p['refs']
            if id_=='sardine':
                rows.append(('Name in 0.23','Peanut is the Maine Coon. The original prose retains his earlier name.'))
                refs.append('landing')
            for field, label in [('what','Force'), ('voice','Voice'), ('wants','Wants'),
                                 ('knows','Knows'), ('arc','Story outline'), ('paramNote','Proposal'),
                                 ('build','Possible work'), ('content','Scope'), ('gate','Test')]:
                val = obj.get(field)
                if val and val != p['lead']:
                    rows.append((label, val))
            for val in obj.get('needs', []):
                rows.append(('Character test',val))
            for room, note, *_ in obj.get('rooms', []):
                rows.append((room, note))
            for who, line in obj.get('quotes', []) + obj.get('lines', []):
                rows.append((who, line, 'quote'))
            for how, label in [('kill', 'Kill'), ('spare', 'Spare')]:
                if how in obj:
                    choice = obj[how]
                    rows += [(label+' · gift',choice['gift']), (label+' · cost',choice['cost'])]
                    for system,effect in choice['fx'].items():
                        rows.append((label+' · '+systems.get(system,system),effect))
            for field in ['people','things','foes','where','regions','home','region','teacher']:
                links = obj.get(field) or []
                refs.extend(links if isinstance(links,list) else [links])
            if key=='regions':
                refs.insert(0,'atlas')
            if key=='beats':
                t, d = obj['t'], obj['d']
                rows.append(('Provisional timing', f'Hour {t:g} to {t+d:g} in the original outline.'))
            if key=='gods':
                refs.insert(0,'choices')

    # Give every note a way back to its sources without copying old statuses.
    for a,b,mode,status,note in book['routes']:
        for here,there in [(a,b),(b,a)]:
            pages[here]['rows'].append((mode.capitalize(), note or 'Passage', there))
            pages[here]['refs'].append(there)
    for a,b,kind,note in book['relations']:
        for here,there in [(a,b),(b,a)]:
            pages[here]['rows'].append((kind.capitalize(),note,there))
            pages[here]['refs'].append(there)
    for id_,p in pages.items():
        p['refs'] = list(dict.fromkeys(ref for ref in p['refs'] if ref in pages and ref!=id_))
    for id_,p in pages.items():
        for ref in p['refs']:
            target=pages[ref]
            if target['shelf']>=p['shelf'] and id_ not in target['refs'] and id_!='atlas':
                target['refs'].append(id_)
    return dict(items=list(pages.values()),
                ports=[[r['id'],r['mx'],r['my']] for r in book['regions']],
                paths=[[r[0],r[1],r[2]] for r in book['routes']])


def skyline():
    """An engraved seascape. All ornament is local vector geometry."""
    import math
    parts = ['''<svg class="coast" viewBox="0 0 520 152" aria-hidden="true" focusable="false">
    <defs>
    <linearGradient id="sun" x2="0" y2="1">
    <stop stop-color="#ffeeaf"/><stop offset="1" stop-color="#ea8564"/></linearGradient>
    <linearGradient id="mist"><stop stop-color="#17273a"/><stop offset=".44" stop-color="#17273a" stop-opacity="0"/></linearGradient>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 28V0H28" fill="none" stroke="#4f7184" stroke-width=".7"/></pattern>
    </defs><rect width="520" height="152" fill="url(#grid)" opacity=".6"/>
    <g fill="none" stroke="#d4b975" stroke-width=".7">''']
    for n in [54,58,78,127,179]:
        parts.append(f'<circle cx="282" cy="85" r="{n}" opacity=".58"/>')
    for n in range(48):
        x,y=math.sin(math.tau*n/48),math.cos(math.tau*n/48)
        parts.append(f'<path opacity=".62" d="M{282+59*x:.1f} {85+59*y:.1f}l{(13 if n%4==0 else 6)*x:.1f} {(13 if n%4==0 else 6)*y:.1f}"/>')
    parts.append('</g><circle cx="282" cy="85" r="49" fill="url(#sun)"/>')
    for n in range(8):
        parts.append(f'<path d="M230 {68+n*5}h104" stroke="#502e45" opacity=".47" stroke-width="{.6+n*.35}"/>')
    for x,y in [(88,51),(138,20),(200,62),(357,26),(476,68),(390,40)]:
        parts.append(f'<path d="M{x} {y-6}l1 5 5 1-5 1-1 5-1-5-5-1 5-1z" fill="#ffe8ac"/>')
    for n in range(39):
        x=n*14
        if 223<x<335:
            continue
        ht=17+int((23+20*math.sin(n/2.2))*abs(math.sin(n*1.31)))
        if n in [13,27,29]:
            ht+=38
        y=111-ht
        parts.append(f'<path d="M{x} 111V{y}l8 -{6+n%3*3} 8 {6+n%3*3}V111" fill="#0c192b" stroke="#89b5b3" stroke-width=".7"/>')
        for j in range(4,ht-3,8):
            for k in [3,8]:
                if (j+k*n)%7<4:
                    parts.append(f'<rect x="{x+k}" y="{y+j}" width="2" height="4" fill="#f8bf75"/>')
    parts.append('<rect y="106" width="520" height="46" fill="#142338"/>')
    for n in range(53):
        x=(n*71)%480
        y=108+(n*17)%44
        parts.append(f'<path d="M{x} {y}h{11+n%43}" stroke="#679b9f" stroke-width=".6"/>')
    for j in range(11):
        parts.append(f'<path d="M{251+j+(j*7)%11} {108+4*j}h{54-j*4}" stroke="#ffc07a" opacity="{1-j*.07}"/>')
    parts.append('<rect width="520" height="152" fill="url(#mist)"/></svg>')
    return ''.join(parts)


DOCUMENT = r'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>The Chart Room · High-Water Mark 0.26</title>
<style>
*{box-sizing:border-box}
:root{--sea:#17273a;--ink:#18283c;--edge:#c7bda5;--deep:#245e62;--paper:#fff9ec;--dark:#101f32;--serif:Georgia,"Liberation Serif",serif;--mono:"Courier New",monospace}
body{margin:0;background:#dfd8c9;color:var(--ink);font:16px/1.5 system-ui,sans-serif}
button,select,input{font:inherit;color:inherit}
button,a,select{cursor:pointer}
button{background:none;border:none}
a{color:#1e5763;text-decoration-thickness:1px;text-underline-offset:3px}
:focus-visible{outline:3px solid #c45c20;outline-offset:3px}
header{background:var(--sea);color:var(--paper);border-bottom:3px double #e6b874}
.wrap{width:min(1380px,100%);margin:auto;padding:0 clamp(16px,3vw,48px)}
.mast{height:134px;position:relative;display:flex;align-items:center;isolation:isolate;overflow:hidden}
.coast{position:absolute;right:0;top:0;z-index:-1;height:100%;width:auto}
.eyebrow,.cap,.number,.count,summary{font:700 12px/1.45 var(--mono);letter-spacing:1.5px;text-transform:uppercase}
.eyebrow{color:#efc887}
h1,h2,h3,p{margin:0}
h1{font:normal clamp(38px,4vw,57px)/1.12 var(--serif);letter-spacing:-1.6px}
h1 em{font-weight:400;color:#f3d391}
header .cap{margin-top:8px;color:#cbdad9;font-size:11px;letter-spacing:1px}
main{height:calc(100dvh - 137px);min-height:580px;display:flex;flex-flow:column}
.tools{display:flex;align-items:center;gap:19px;padding:17px 0;flex-wrap:wrap}
.search{display:flex;gap:8px;align-items:center;flex:0 1 335px;background:#fffbf2;border:1px solid #968c79;border-radius:5px;padding:4px 12px}
.search input{width:100%;padding:4px 0;background:none;border:none;min-width:0}
.search input:focus{outline:none}
.search:focus-within{outline:3px solid #285d65}
kbd{border:1px solid #b9b29d;border-bottom-width:2px;background:#eee8dc;border-radius:3px;padding:1px 6px;font:14px var(--mono)}
nav{display:flex;gap:3px;flex-wrap:wrap}
nav button,select,#clear,.pagination button{font-size:14px;font-weight:600;border-radius:4px;padding:8px 13px}
nav button[aria-pressed=true]{color:white;background:#224350}
nav button:hover,.pagination button:hover,#clear:hover{box-shadow:inset 0 0 0 1px #687b80}
select{margin-left:auto;border:1px solid #9a927d;background:#f2ede0;max-width:220px}
.split{min-height:0;display:grid;grid-template-columns:335px minmax(0,1fr);flex:1;box-shadow:0 5px 18px #34280f20}
aside{background:var(--dark);color:#ebf2f4;min-height:0;display:flex;flex-flow:column;border-radius:6px 0 0 6px;overflow:hidden}
.indexHead{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #4e5b69}
.count{color:#dce5e6;font-size:12px}
#clear{color:#f3d392;padding:3px 5px}
#list{overflow:auto;scrollbar-color:#506376 #142237;padding:0 11px 18px}
#list h3{font:700 12px var(--mono);color:#eec78c;letter-spacing:1.4px;text-transform:uppercase;margin:24px 10px 9px}
.entry{display:flex;width:100%;align-items:baseline;gap:14px;padding:10px;border-left:3px solid transparent;text-decoration:none;color:#eeeef0;line-height:1.35;font-size:15px}
.number{color:#98b7c1;font-size:11px;min-width:22px}
.entry:hover{background:#233a50}
.entry[aria-current]{background:#294754;border-color:#f2c37d;color:white}
.entry[aria-current] .number{color:#ffd698}
#reader{overflow:auto;scrollbar-color:#968c72 #eee6d3;background:var(--paper);border:1px solid #b3aa98;border-left:none;border-radius:0 6px 6px 0}
.pagination{display:flex;align-items:center;gap:5px;border-bottom:1px solid var(--edge);min-height:52px;padding:6px 19px;color:#3c5057;font-size:14px}
.pagination span{margin-left:auto;font:13px var(--mono)}
.pagination button{padding:7px}
button:disabled{opacity:.38;cursor:default;box-shadow:none!important}
article{padding:clamp(22px,3.1vw,54px);max-width:910px;margin:auto}
article:focus{outline:none}
.source{display:flex;gap:10px;align-items:center;flex-wrap:wrap;color:#306262}
.source b{background:#dceadf;color:#1f5d56;border:1px solid #8eafa5;padding:4px 9px;letter-spacing:1.1px;border-radius:4px}
.s1 .source b{color:#624579;background:#f3ebf8;border-color:#c8b3d8}
.s2 .source b{color:#784021;background:#f6e1c4;border-color:#d0a16d}
.callout{padding:12px 16px;line-height:1.5;background:#f4e7ce;color:#674523;margin-top:17px;border-left:3px solid #bc8946;font-size:14px}
.s1 .callout{background:#f3edf3;color:#573966;border-color:#946da3}
h2{font:normal clamp(35px,3vw,50px)/1.08 var(--serif);letter-spacing:-1px;margin:22px 0 14px}
.lead{font:normal clamp(21px,1.65vw,25px)/1.46 var(--serif);color:#285762;max-width:63ch}
.row{display:grid;grid-template-columns:minmax(100px,22%) 1fr;gap:20px;border-top:1px solid #dad0bc;padding:15px 0;font:16px/1.6 Arial,"Liberation Sans",sans-serif}
.row span{font-weight:650;font-size:14px;line-height:1.55;color:#506065}
.row a{font-weight:bold}
.quote{font:italic 21px/1.5 var(--serif)}
.details{margin-top:24px}
.related{margin-top:15px;padding-top:18px;border-top:3px double var(--edge)}
.related h3{color:#75522d;margin-bottom:13px}
.related a{display:block;font:normal 18px/1.3 var(--serif);text-decoration:none;border-bottom:1px solid #e4daca;padding:9px 4px}
.related a:hover{text-decoration:underline}
.related a small{font:11px var(--mono);letter-spacing:.7px;text-transform:uppercase;float:right;color:#6a5148;padding:4px 0 0 10px}
.linkset{display:grid;grid-template-columns:1fr 1fr;column-gap:25px;clear:both}
footer{display:flex;justify-content:space-between;gap:15px;align-items:center;padding:12px 0 15px;font-size:13px;color:#45545b}
footer a{font-weight:bold}
figure{margin:22px 0 15px;background:var(--sea);color:#efd9a7;border-radius:5px;padding:12px}
figure svg{width:100%;height:auto;display:block}
figure a{fill:#204253;stroke:#edcc8c;stroke-width:1.75}
figure a:hover,figure a:focus{fill:#a4412b;stroke:white}
figure a text{fill:white;stroke:none;font:700 13px monospace}
figcaption{text-align:center;font:12px/1.5 var(--mono)}
.noneyet{font:24px/1.5 var(--serif);padding:45px}
#mobile{display:none}
@media(max-width:1100px){
 .split{grid-template-columns:278px minmax(0,1fr)}.tools{gap:8px}.search{flex:1 1 180px}nav button{padding:8px}
 .row{display:block}.row span{display:block;margin-bottom:6px}.linkset{grid-template-columns:1fr}
}
@media(max-width:820px){
 main{height:auto;min-height:0}.mast{height:113px}.coast{right:-34px;opacity:.66}.tools{display:grid;grid-template-columns:minmax(0,1fr) auto}
 .split{display:block}nav{grid-column:1/-1;grid-row:2}nav button{font-size:13px}select{max-width:143px}
 aside,#reader{border-radius:4px}#list{max-height:200px}.pagination{padding:5px 9px}.pagination button{font-size:13px}#mobile{display:block}
 #reader{margin-top:7px;min-height:300px}.source{font-size:11px}footer{flex-wrap:wrap}
}
@media(max-width:620px){
 .coast{right:-98px;opacity:.46}.mast div{text-shadow:0 2px 5px #17273a}.eyebrow,header .cap{font-size:10px;letter-spacing:1px}
 .wrap{padding:0 12px}.search{padding:4px 8px}.search kbd{display:none}
 nav{gap:0;justify-content:space-between}nav button{font-size:12px;padding:8px 5px}
 .entry{font-size:14px}.pagination span{font-size:11px}article{padding:20px}figure{margin-inline:-15px}
}
@media print{header,.tools,aside,footer,.pagination{display:none}main,.split,#reader{display:block;height:auto;overflow:visible;box-shadow:none;background:white;border:0}article{padding:0}}
</style></head>
<body>
<header><div class="wrap mast">
<div><p class="eyebrow">The High-Water Mark</p><h1>The <em>Chart Room</em></h1>
<p class="cap">Director’s edition &nbsp; / &nbsp; 0.26 Home Waters</p></div>
__SKY__</div></header>
<main class="wrap">
<section class="tools" aria-label="Find entries">
<label class="search"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/></svg>
<input type="search" id="search" aria-label="Search across the chart room" autocomplete="off" placeholder="Find an entry"><kbd>/</kbd></label>
<nav id="filters" aria-label="Source"></nav>
<select id="group" aria-label="Topic"></select>
</section>
<div class="split">
<aside aria-label="Results">
<div class="indexHead"><span class="count" aria-live="polite" id="count"></span><button id="clear">Reset</button></div>
<div id="list"></div></aside>
<section id="reader" aria-label="Reading pane">
<div class="pagination"><button id="mobile">Index</button><button id="back">← Previous</button><button id="next">Next →</button><span id="position"></span></div>
<article id="article" tabindex="-1"></article>
</section>
</div>
<footer><span>Press / to find &nbsp; · &nbsp; ↑ ↓ to browse &nbsp; · &nbsp; Esc to reset</span><a href="#atlas">Open the earlier sea chart →</a></footer>
</main>
<noscript>This offline edition uses JavaScript to show the index and articles. Enable it locally to read the chart.</noscript>
<script type="application/json" id="data">__DATA__</script>
<script>
'use strict';
const $=id=>document.getElementById(id);
const {items,ports,paths}=JSON.parse($('data').textContent),byId=new Map(items.map(p=>[p.id,p]));
const labels=['Playable 0.26','Field notes','PR #1 archive'],tabs=['All','Playable 0.26','Field notes','PR #1 archive'];
const el=(tag,text,css)=>{
 const e=document.createElement(tag);
 if(text!=null)e.textContent=text;
 if(css)e.className=css;
 return e
};
const link=p=>{const a=el('a',p.name);a.href='#'+p.id;return a};
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'');
const groups=[...new Set(items.map(p=>p.group))];
for(const [i,p] of items.entries()){
 p.number=String(i+1).padStart(3,'0');
 p.find=norm([p.name,p.group,p.lead,p.tag,...p.rows.flat()].join(' '))
}
let shelf=-1,results=[],active=null;
function reset(){
 shelf=-1;$('search').value='';$('group').value=''
}
function atlas(){
 const fig=el('figure'),svg=(tag,attr={})=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in attr)node.setAttribute(k,attr[k]);return node
 };
 const board=svg('svg',{viewBox:'0 0 740 296','aria-label':'Earlier regional connections by reference number'});
 const centers=new Map(ports.map(([id,x,y],i)=>[id,[270+x*36,26+y*47]]));
 // Separate the three floors in the postal shaft for readable targets.
 centers.set('office',[241,212]);centers.set('shaft',[241,243]);centers.set('mailroom',[241,274]);
 for(let i=10;i<740;i+=36)board.append(svg('path',{d:'M'+i+' 0v296',stroke:'#2a4155'}));
 for(let i=26;i<296;i+=47)board.append(svg('path',{d:'M0 '+i+'h740',stroke:'#2a4155'}));
 for(const [from,to,kind] of paths){
   const [x,y]=centers.get(from),[u,v]=centers.get(to);
   const foot=kind==='door'||kind==='fork';
   const path=svg('path',{d:'M'+x+' '+y+(kind==='sea'?'Q130 320 ':'L')+u+' '+v,
   fill:'none',stroke:foot?'#ebc579':'#76c6ca','stroke-width':2,'stroke-dasharray':foot?'none':'4 4'});
   board.append(path)
 }
 for(const [i,[id]] of ports.entries()){
   const [x,y]=centers.get(id),title=byId.get(id).name;
   const a=svg('a',{href:'#'+id,'aria-label':title}),tip=svg('title');tip.textContent=title;
   const t=svg('text',{x,y:y+4,'text-anchor':'middle'});t.textContent=i+1;
   a.append(tip,svg('circle',{cx:x,cy:y,r:14}),t);board.append(a)
 }
 fig.append(board,el('figcaption','Select a port below or on the chart. Gold lines mark doors and forks.'));return fig
}
function paint(){
 const p=active,index=results.indexOf(p),out=$('article');
 $('back').disabled=index<=0;$('next').disabled=index<0||index===results.length-1;
 $('position').textContent=index<0?'':(index+1)+' / '+results.length;
 out.replaceChildren();$('reader').scrollTop=0;
 if(!p){out.append(el('p','No entries match. Try a name or reset the filters.','noneyet'));return}
 out.className='s'+p.shelf;
 const source=el('div',null,'source cap');
 source.append(el('b',labels[p.shelf]),el('span',p.group+(p.tag?'  /  '+p.tag:'')));
 out.append(source,el('h2',p.name));
 if(p.shelf===2)out.append(el('p','Historical draft from unmerged PR #1, based on 0.7. Relationships, gods, prices and timing remain provisional.','callout'));
 if(p.shelf===1)out.append(el('p','A question or design direction. Verify what happens in the current build.','callout'));
 if(p.lead){const lead=el('p',p.lead,'lead');if(p.shelf)lead.style.marginTop='16px';out.append(lead)}
 if(p.id==='atlas')out.append(atlas());
 const body=el('div',null,'details');
 for(const [title,text,type] of p.rows){
  const row=el('div',null,'row'),para=el('p',null,type==='quote'?'quote':'');
  if(byId.has(type))para.append(link(byId.get(type)),document.createTextNode('  ·  '));
  para.append(document.createTextNode(text));row.append(el('span',title),para);body.append(row)
 }
 out.append(body);
 if(p.refs.length){
   const r=el('section',null,'related'),grid=el('div',null,'linkset');
   r.append(el('h3',p.id==='atlas'?'Port index':'Follow the thread','cap'),grid);
   for(const [j,id] of p.refs.entries()){
    const dest=byId.get(id),a=link(dest);
    if(p.id==='atlas')a.prepend(document.createTextNode((j+1)+'  ·  '));
    else a.prepend(el('small',dest.shelf===2?'Draft':dest.group));
    grid.append(a)
   }
   out.append(r)
 }
}
function show(p,move=false){
 active=p;paint();
 const list=$('list'),old=list.querySelector('[aria-current]');if(old){old.removeAttribute('aria-current');old.tabIndex=-1}
 if(!p)return;
 const item=$('item-'+p.id);
 item.setAttribute('aria-current','page');item.tabIndex=0;
 const rect=item.getBoundingClientRect(),bounds=list.getBoundingClientRect();
 if(rect.top<bounds.top||rect.bottom>bounds.bottom)list.scrollTop+=rect.top-bounds.top-bounds.height/3;
 if(move){
  $('article').focus({preventScroll:true});
  if(matchMedia('(max-width:820px)').matches)$('reader').scrollIntoView()
 }
}
function refresh(wanted){
 const available=items.filter(p=>shelf===-1||p.shelf===shelf),group=$('group'),topic=group.value;
 group.replaceChildren(new Option('All topics',''));
 for(const g of groups)if(available.some(p=>p.group===g))group.add(new Option(g,g));
 if(available.some(p=>p.group===topic))group.value=topic;
 const words=norm($('search').value).trim().split(/\s+/);
 results=available.filter(p=>(!group.value||group.value===p.group)&&words.every(w=>p.find.includes(w)));
 $('count').textContent=results.length+(results.length===1?' entry':' entries');
 [...$('filters').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===shelf+1)));
 const list=$('list');list.replaceChildren();list.scrollTop=0;
 let last='';
 for(const p of results){
  if(p.group!==last){list.append(el('h3',p.group));last=p.group}
  const a=link(p);a.className='entry';a.tabIndex=-1;a.id='item-'+p.id;a.prepend(el('span',p.number,'number'));list.append(a)
 }
 show(results.includes(wanted)?wanted:results[0])
}
function openPage(p){
 if(!results.includes(p)){reset();refresh(p)}
 show(p,true);
 if(location.hash!=='#'+p.id)history.pushState(null,'','#'+p.id)
}
function step(n){
 const p=results[results.indexOf(active)+n];
 if(p)show(p)
}
tabs.forEach((title,i)=>{
 const b=el('button',title);
 b.onclick=()=>{shelf=i-1;$('group').value='';refresh()};$('filters').append(b)
});
$('search').oninput=()=>refresh();$('group').onchange=()=>refresh();
$('clear').onclick=()=>{reset();refresh();$('search').focus()};
$('back').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('mobile').onclick=()=>{$('search').focus();$('search').scrollIntoView()};
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey)return;
 const p=byId.get(a.getAttribute('href').slice(1));if(!p)return;
 e.preventDefault();openPage(p)
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();$('clear').click();return}
 if(e.key==='/'&&e.target!==$('search')){e.preventDefault();$('search').focus();$('search').select();return}
 if(e.target===$('group'))return;
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();step(e.key==='ArrowDown'?1:-1);
  if(e.target.closest('#list')&&active)$('item-'+active.id).focus({preventScroll:true})
 }
 if(e.key==='Enter'&&e.target===$('search')&&active){e.preventDefault();openPage(active)}
});
window.onpopstate=()=>{reset();refresh(byId.get(location.hash.slice(1)))};
refresh(byId.get(location.hash.slice(1)));
</script></body></html>'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, required=True, help='Chart Room bible.json')
    parser.add_argument('--output', type=Path, default=ROOT / '../../outputs/Chart-Room.html')
    args = parser.parse_args()
    if args.output.suffix.lower() != '.html':
        parser.error('The output must be an .html file')
    # The data element is inert. Escaping '<' also prevents a literal closing
    # script tag in an imported quotation. DOM rendering uses textContent.
    raw = json.dumps(collect(args.source),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(DOCUMENT.replace('__SKY__',skyline()).replace('__DATA__',raw),encoding='utf-8')
    print(args.output.resolve())


if __name__=='__main__':
    main()
