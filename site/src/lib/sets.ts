import { cetasikas } from './cetasikas.ts';
import type { Cetasika, GroupId } from './types.ts';

/**
 * The 52 factors in the sets the sampayoga sheet counts them in ("Factor by Factor").
 * `always` means fixed in every citta of the group: all 89, the 12 unwholesome, or the 59 beautiful.
 * _bugcheck.mjs checks that claim against the citta data.
 */
export type FactorSet = {
	id: string;
	group: GroupId;
	always: boolean;
	/** Full name, used where the set stands alone. */
	title: string;
	/** Short name for tight places. */
	short: string;
	pali?: string;
	note: string;
	factors: Cetasika[];
};

function range(from: string, to: string): Cetasika[] {
	const a = cetasikas.findIndex((factor) => factor.id === from);
	const b = cetasikas.findIndex((factor) => factor.id === to);
	if (a < 0 || b < a) throw new Error(`Bad factor range ${from}–${to}`);
	return cetasikas.slice(a, b + 1);
}

export const factorSets: FactorSet[] = [
	{
		id: 'universals',
		group: 'universal',
		always: true,
		title: 'The 7 universals',
		short: '7 universals',
		pali: 'Sabbacittasādhāraṇa',
		note: 'In all 89 cittas: wholesome, unwholesome, or neither.',
		factors: range('phassa', 'manasikara')
	},
	{
		id: 'occasionals',
		group: 'occasional',
		always: false,
		title: 'The 6 occasionals',
		short: '6 occasionals',
		pali: 'Pakiṇṇaka',
		note: 'They can join wholesome and unwholesome moments alike. Bare seeing or hearing has none of them.',
		factors: range('vitakka', 'chanda')
	},
	{
		id: 'universal-unwholesome',
		group: 'unwholesome',
		always: true,
		title: 'The 4 universal unwholesome factors',
		short: '4 universal unwholesome',
		note: 'All four are in every one of the 12 unwholesome cittas, whatever else is there.',
		factors: range('moha', 'uddhacca')
	},
	{
		id: 'greed',
		group: 'unwholesome',
		always: false,
		title: 'With greed',
		short: 'greed set',
		note: 'Greed is in all 8 greed-rooted cittas. Wrong view is in four of them. Conceit may join the other four. View and conceit never meet.',
		factors: range('lobha', 'mana')
	},
	{
		id: 'hatred',
		group: 'unwholesome',
		always: false,
		title: 'With hatred',
		short: 'hatred set',
		note: 'Hatred is in both hatred-rooted cittas. At most one of the other three joins it.',
		factors: range('dosa', 'kukkucca')
	},
	{
		id: 'sloth-torpor',
		group: 'unwholesome',
		always: false,
		title: 'With a mind that needed prompting',
		short: 'sloth and torpor',
		note: 'They may join the 5 prompted unwholesome cittas, and they come as a pair.',
		factors: range('thina', 'middha')
	},
	{
		id: 'doubt',
		group: 'unwholesome',
		always: false,
		title: 'With doubt',
		short: 'doubt',
		note: 'In one citta only, the delusion-rooted one accompanied by doubt.',
		factors: range('vicikiccha', 'vicikiccha')
	},
	{
		id: 'universal-beautiful',
		group: 'beautiful',
		always: true,
		title: 'The 19 universal beautiful factors',
		short: '19 universal beautiful',
		note: 'All nineteen are in every one of the 59 beautiful cittas. If one is there, the other eighteen are too.',
		factors: range('saddha', 'cittujjukata')
	},
	{
		id: 'abstinences',
		group: 'beautiful',
		always: false,
		title: 'The 3 abstinences',
		short: '3 abstinences',
		pali: 'Virati',
		note: 'In a mundane wholesome moment, one at a time and often none. In path and fruition, all three together.',
		factors: range('samma-vaca', 'samma-ajiva')
	},
	{
		id: 'illimitables',
		group: 'beautiful',
		always: false,
		title: 'The 2 illimitables',
		short: '2 illimitables',
		pali: 'Appamaññā',
		note: 'One or the other, never both. Compassion meets suffering and sympathetic joy meets happiness.',
		factors: range('karuna', 'mudita')
	},
	{
		id: 'wisdom',
		group: 'beautiful',
		always: false,
		title: 'Wisdom',
		short: 'wisdom',
		pali: 'Paññā',
		note: 'In 47 of the 59 beautiful cittas. A moment can be mindful and kind without it.',
		factors: range('pannindriya', 'pannindriya')
	}
];

if (factorSets.flatMap((set) => set.factors.map((factor) => factor.id)).join() !== cetasikas.map((factor) => factor.id).join()) {
	throw new Error('The factor sets skip or repeat a factor');
}

const byFactor = new Map(factorSets.flatMap((set) => set.factors.map((factor) => [factor.id, set] as const)));

export function setOf(factorId: string): FactorSet {
	const set = byFactor.get(factorId);
	if (!set) throw new Error(`No set for ${factorId}`);
	return set;
}

export function getSet(id: string): FactorSet {
	const set = factorSets.find((item) => item.id === id);
	if (!set) throw new Error(`Unknown factor set ${id}`);
	return set;
}

/** How often a set's factors turn up, in plain words. */
export function presence(set: FactorSet): string {
	if (set.group === 'universal') return 'In every moment';
	if (set.group === 'occasional') return 'In some moments';
	return `In ${set.always ? 'every' : 'some'} ${set.group} ${set.always ? 'moment' : 'moments'}`;
}

/** The six pairs inside the nineteen: the same quality, once for the mental factors and once for consciousness. */
export const sixPairs = Array.from({ length: 6 }, (_, i) => {
	const [kaya, citta] = getSet('universal-beautiful').factors.slice(7 + i * 2, 9 + i * 2);
	return { quality: kaya.gloss.replace(' of mental factors', ''), kaya, citta };
});
