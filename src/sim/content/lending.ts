/**
 * The lending shelf's own books (roadmap #5): three copies that belong
 * to the station, not to the stock. They are lent free and always come
 * back — what changes is what comes back inside them. Titles are real
 * Reading stock, so their tags judge an enquiry honestly.
 */
export const LENDING_DECOR_ID = 'lending-shelf';

/** The three loan copies, by stock item id. */
export const LOAN_BOOK_IDS: string[] = [
  'the-quiet-hills',
  'night-on-the-slow-line',
  'wildflowers-of-the-halt',
];

/** Strangers the village knows by sight, for signing the loan book. */
export const BORROWER_NAMES: string[] = [
  'Mrs Hart',
  'Mr Pemberton',
  'Miss Rook',
  'Old Mr Vallance',
  'Mrs Adeyemi',
  'Mr Crowe',
  'Miss Bellamy',
  'Mrs Fenwick',
  'Mr Okafor',
  'Miss Larkspur',
  'Mrs Trevithick',
  'Mr Halloway',
];

/** Notes left inside returned books, unsigned or nearly. */
export const LOAN_NOTES: string[] = [
  'Finished it on the 14:10 and sat a while after. Thank you for the loan of it.',
  'Page 40 made me miss my stop, in the good way. Sorry about the pencil mark; it rubbed out.',
  'Read this aloud to my sister over the fence. She says the middle chapter is the best.',
  'I have put a pressed leaf where I stopped. It seemed to belong there.',
  'Brought it back a day late because the ending wanted a second sitting. Worth it.',
  'Whoever had this before me underlined the kind sentences. I have added one of my own.',
  'A good book for a slow train. The lane looks different after it.',
  'Thank you. I only meant to look at the pictures and read the whole thing standing up.',
  'The stove, the bench, and this. Best waiting room in the county, whatever the district says.',
  'Returned with thanks. I have told two people about the shelf and one of them believed me.',
  'Read it twice. The second time I noticed the cat on page nine.',
  'I owe the shelf a story back. This will have to do until I write one.',
];

/** Bookmarks left behind, described as found. */
export const LOAN_BOOKMARKS: string[] = [
  'A train ticket from 1949, used as a bookmark and left there on purpose.',
  'A strip of green ribbon, neatly pressed flat.',
  'A postcard of Hollybush Bridge, blank on the back except for a pencilled page number.',
  'A feather, clean and barred, holding the place at chapter six.',
  'A shopping list: tea, thread, patience. The last one underlined twice.',
  'A pressed violet in tissue paper, fragile as anything.',
  'A brass paperclip bent into roughly the shape of a locomotive.',
  'A recipe card for honey buns, in a hand very like Priya’s.',
];

/** What a borrower says when the book is pressed on them. */
export const LEND_REPLIES: string[] = [
  'A lending shelf? Oh, that is kind. I’ll bring it back when I’m through.',
  'Borrow it, really? Then I shall read it properly, not just on the train.',
  'You trust me with it? Well. I’ll look after it like a timetable.',
  'That is the nicest thing a station has ever done for me. Back in a few days, promise.',
];
