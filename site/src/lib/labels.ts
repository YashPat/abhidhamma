import type { GroupId, NoteKind, Together } from './types';

export const groupMeta: Record<
	GroupId,
	{ label: string; count: number; blurb: string }
> = {
	universal: {
		label: 'In every moment',
		count: 7,
		blurb:
			'The seven universals, with no exception. Remove any one of them and there is no knowing left.'
	},
	occasional: {
		label: 'In some moments',
		count: 6,
		blurb:
			'The six occasionals. They can join wholesome and unwholesome moments alike, and bare seeing or hearing has none of them.'
	},
	unwholesome: {
		label: 'Unwholesome',
		count: 14,
		blurb:
			'Four are in every unwholesome moment. The other ten depend on which kind it is.'
	},
	beautiful: {
		label: 'Beautiful',
		count: 25,
		blurb:
			'Nineteen are in every beautiful moment, mindfulness among them. The other six come and go.'
	}
};

export const togetherMeta: Record<Together, { label: string; hint: string }> = {
	jobs: {
		label: 'Not alternatives',
		hint: 'These are not a menu. The work is telling the jobs apart.'
	},
	exclusive: {
		label: 'Do not share a moment',
		hint: 'When one of the pair is present, the other is absent.'
	},
	partial: {
		label: 'Co-arising is uneven',
		hint: 'Some of this set can be present while others are missing.'
	}
};

export const noteKindLabel: Record<NoteKind, string> = {
	definition: 'Defined apart in the sheets',
	rule: 'A combination rule',
	class: 'Different citta classes',
	function: 'Opposed in what they do'
};
