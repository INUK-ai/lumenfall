// The regions of the garden (v5.6, docs/decisions/0049): which place belongs to which, and nothing else. A region is one
// way of building, one thing that grows, one light and one air (regions-art.js), and what lives there (foes.js).
//   court   the home court: carved arcades, moss            book   the archive beside it: shelves to the roof
//   water   the waterways: brick vaults, mouths, gates      bell   the bell and its roots: timber, chains, bronze
//   root    under the earth: no wall that anyone built      glass  the greenhouse and all that lies over it: iron and panes
//   silver  where the greenhouse's light was led down to the archive: black mirrors in brass
//   shade   where the light of the well has never come: grey linen, pale roots, dusk
//   tower   the lighthouse nobody keeps: brick, old iron, blue evening in the windows
//   salt, snow, mint   the far gardens                      road   the way home through the roots
export const REGION={atrium:'court',garden:'court',archive:'book',aqueduct:'water',depths:'water',culvert:'water',deepdrain:'water',
  belfry:'bell',bellroot:'bell',bellpit:'bell',echoheart:'bell',cellar:'root',seedroot:'root',
  canopy:'glass',glassroof:'glass',mistspan:'glass',windnest:'glass',seedloft:'glass',pipeway:'glass',stair:'glass',pane:'glass',silverhall:'silver',dawnwell:'silver',shadecourt:'shade',stiltway:'shade',coldnest:'shade',leanstair:'tower',hollowlamp:'tower',salt:'salt',snow:'snow',mint:'mint'};
export const regionOf=room=>room.way?'road':REGION[room.theme]||'court';
