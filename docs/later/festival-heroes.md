# Later: heroes for festivals

**This is not in the build.** On 31 December 2026 the store owner put festival heroes off, to build them one day after the store. Until then the home has one opening section, whose words and products are edited on the home's own form (HOM-14).

These are the rules as they were drafted that day, before that decision. Nobody has agreed to them, so read them again with the store owner before building any. Their numbers, HOM-15 to HOM-27, are used nowhere else.

## The idea

The store owner wants hundreds of opening sections for the home, for festivals and events. So a hero is content, like a product, and only its design is code.

Heroes are a list of their own in the admin panel. A hero holds a name, what it is for, a design, its words, its pictures, its ground, its movement and its dates. One hero is the usual one, and shows whenever no other is due. Making a hero, changing it or taking it away needs no code and no release.

Three other ways were weighed:

- **A block in the home page's layout, as the template does it.** The next festival would mean editing the live home page on the day. A hero couldn't wait for its date, be used again next year or be seen on another day.
- **A component for each festival.** The canvas of 24 December 2026 has 84 designs for nine festivals. As code, each new one would need a developer and a release.
- **A free canvas, where everything can be placed by hand.** It can make anything, and it breaks on a phone, with a long word or with large text. Pictures that all have one size, laid over each other, give the freedom without the placing.

A new design costs code once. Until then, "Full scene" shows any picture drawn elsewhere.

## The rules

- **HOM-15** A hero's design is one of the six below. They make every kind of opening section on the store owner's canvas of festival homes. A seventh is code written once, and then serves any number of heroes. Changing a hero's design keeps every word and picture already in the form.

| Design                   | What it shows                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| Maker's thread           | The newest arrival batch, with four photographs on the craft's own thread. It fills itself (HOM-2). |
| Drawing beside the words | One drawing, such as a lamp or a kite, with the words next to it                                    |
| Full scene               | A picture across the whole section, with the words over its quiet side                              |
| Words only               | The chalk line, a large heading, a sentence and the button                                          |
| Slim strip               | A low band above the usual hero                                                                     |
| Trim                     | A drawn border under the header, above the usual hero                                               |

- **HOM-16** The words are the chalk line, the heading, one sentence, the button and one quiet link, each with its own field. The chalk line has a language beside it, such as Bengali or Hindi in English letters, so that a screen reader says it well. The words stand at the left, in the middle or at the right. An empty field leaves out its line.
- **HOM-17** A hero takes up to six pictures, laid over each other like sheets of clear film. All have the same size, so nobody has to place anything. Each has a file for a laptop and may have one for a phone. Without one, the phone shows the part round the marked point (CAT-56). The hero has one description for screen readers, or is marked as decoration.
- **HOM-18** The ground is one of the store's named colours or a colour of the store owner's own. The store works out whether the words are dark or light on it. It refuses a ground on which neither reads well, at 4.5 to 1, and offers the nearest one that does.
- **HOM-19** A hero's picture is a JPEG, PNG, WebP or SVG file. An SVG is cleaned as it is uploaded, of scripts, of outside addresses and of anything that isn't a drawing, and a page only ever shows it as a picture. No other upload takes SVG.
- **HOM-20** Each picture has one movement from a list, and a moment to start: none, fade in, rise, swing, sway, grow, open, light up or stroll. The Maker's thread sews itself. Everything plays once and is still within five seconds, nothing repeats, and with less motion asked for all of it is simply in place.
- **HOM-21** A hero shows from one date and time until another, in Indian time, and the home changes by itself. When two are due, the one that started last shows, and both forms say so. A hero whose time is over stays in the list. "Use again" copies it, with its dates empty.
- **HOM-22** The form shows the hero on the real home as it is typed, at a phone's and a laptop's width. "See the home on another day" shows which hero comes on that day.
- **HOM-23** Before a hero is published, the form checks it and says in plain words what is missing: a heading over 60 letters, a button that leads nowhere or to an empty list, no description, or pictures over 300 KB together on a phone. A draft can always be saved.
- **HOM-24** A hero adds no script of its own. Its words show before its pictures, and its place is kept, so nothing jumps. A test draws each design with the shortest, the usual and the longest words, at 360, 768 and 1,440 px, and holds it to the speed budget.
- **HOM-25** Any page of the admin panel can open with a hero from the list, such as a page for Durga Puja.
- **HOM-26** A festival hero shows no products, coupons, countdowns or sliders, by the store owner's choice of 24 December 2026.
- **HOM-27** The list of heroes opens on the one that shows now and the ones that come next. Each has a small picture, its dates and one word: Showing, Coming, Over or Draft. It can be narrowed to one festival.

## When it is built

- HOM-1, HOM-14 and HOM-34 change: the home's opening section becomes the usual hero, and its words and products move into that hero.
- CAT-57 lets a hero's pictures be SVG, and CAT-60 lets a hero's ground take a colour.
- FRM-55 names a hero's pictures among the things that move by themselves once.
- The table under CAT-64 gets a row for Heroes.
- HOM-19 needs a cleaner of the store's own: Payload 3.97 refuses an SVG with a script in it, and lets one through that loads pictures from another site.
- HOM-17 changes: Payload keeps no marked point for an SVG, and pictures laid over each other slide apart if each has its own. The point belongs to the hero.
- HOM-21 reads the dates each time the home is drawn. Payload's scheduled publishing is a job, so it would be late after the server was down.
- The canvas has two sets: 54 quiet designs and 30 full drawn ones. In the full ones some things keep moving, which HOM-20 doesn't allow. Ask the store owner which set they want.
