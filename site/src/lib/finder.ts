// The citta finder: plain-language questions that narrow the citta rows to the one a lived moment was.
// Every answer is a test on a CittaRow from citta-data.ts, so the result is always a real row and no count
// is written here. The question wording and hints are this site's reading aid; the facts behind each one
// are quoted or paraphrased from citta.md, cetasika.md, and sampayoga.md, as noted.

import { cittas89 } from './citta-data.ts';
import type { CittaRow } from './types.ts';

export type Scope = 'reaction' | 'sensing' | 'absorption' | 'supramundane';

export type Option = {
	id: string;
	label: string;
	pali?: string;
	hint?: string;
	test: (c: CittaRow) => boolean;
};

export type Question = {
	id: string;
	prompt: string;
	help?: string;
	/** Rows the question says nothing about pass through whatever is answered. */
	applies: (c: CittaRow) => boolean;
	options: Option[];
	/** What would settle the question, shown when it is left open. Absent: the question must be answered. */
	settle?: string;
	/** A follow-up that only makes sense after a specific earlier answer, such as wrong view after "Wanting it". */
	askIf?: (answers: Answers) => boolean;
};

export const UNSURE = 'unsure';

const isAhetuka = (c: CittaRow) => c.group.startsWith('ahetuka');
const isReaction = (c: CittaRow) => c.plane === 'kama' && !isAhetuka(c) && c.group !== 'mahavipaka';
const isSensing = (c: CittaRow) => isAhetuka(c) && c.id !== 'kiriya-smile';
const isAbsorption = (c: CittaRow) => (c.plane === 'rupa' || c.plane === 'arupa') && c.jati !== 'vipaka';

export const scopeOf: Record<Scope, (c: CittaRow) => boolean> = {
	reaction: isReaction,
	sensing: isSensing,
	absorption: isAbsorption,
	supramundane: (c) => c.plane === 'lokuttara'
};

/** The rows the finder can reach. The rest are named on the page, with the reason they are left out. */
export const reachable = cittas89.filter((c) => Object.values(scopeOf).some((inScope) => inScope(c)));
export const unreachable = cittas89.filter((c) => !reachable.includes(c));

const sense = (id: string, label: string, pali: string, hint?: string): Option => ({
	id,
	label,
	pali,
	hint,
	test: (c) => c.label.startsWith(id)
});

export const questions: Question[] = [
	{
		id: 'scope',
		prompt: 'What kind of moment is it?',
		applies: () => true,
		options: [
			{
				id: 'reaction',
				label: 'A response to something',
				hint: 'Wanting it, pushing it away, confusion, or kindness, care, restraint. Most moments you would want to look at are here.',
				test: isReaction
			},
			{
				id: 'sensing',
				label: 'Bare sensing, before any response',
				hint: 'The seeing, hearing, or touching itself, and the steps that receive it. No wanting or rejecting yet.',
				test: isSensing
			},
			{
				id: 'absorption',
				label: 'Meditative absorption',
				pali: 'jhāna',
				hint: 'One of the five jhānas or the four immaterial attainments.',
				test: isAbsorption
			},
			{
				id: 'supramundane',
				label: 'Path or fruition',
				pali: 'lokuttara',
				hint: 'The path or fruition moment that takes Nibbāna as its object.',
				test: (c) => c.plane === 'lokuttara'
			}
		]
	},
	{
		id: 'who',
		prompt: 'Whose moment is it?',
		help: 'The same good act is wholesome (kusala) in anyone not yet an arahant. In an arahant it is functional (kiriya): it does its work and plants no kamma.',
		// Only the beautiful and absorption cittas split on this; adverting is kiriya for everyone.
		applies: (c) => !isAhetuka(c) && c.plane !== 'lokuttara',
		options: [
			{
				id: 'training',
				label: 'Anyone not fully awakened',
				hint: 'You, almost certainly.',
				test: (c) => c.jati !== 'kiriya'
			},
			{
				id: 'arahant',
				label: 'An arahant',
				hint: 'Fully awakened. No unwholesome moment arises, and wholesome action leaves no kamma.',
				test: (c) => c.jati === 'kiriya'
			}
		],
		settle: 'Whether the person is an arahant. For anyone still training, the answer is the first.'
	},
	{
		id: 'root',
		prompt: 'What was the mind doing with its object?',
		help: 'The root is the pull. Greed and hatred never share a moment.',
		applies: isReaction,
		options: [
			{
				id: 'lobha',
				label: 'Wanting it',
				pali: 'lobha',
				hint: 'Leaning toward it, clinging, wanting to hold on. Anything from mild attraction to full craving.',
				test: (c) => c.group === 'lobhamula'
			},
			{
				id: 'dosa',
				label: 'Pushing it away',
				pali: 'dosa',
				hint: 'Irritation, anger, resentment, cruelty. Grief and fear belong here too.',
				test: (c) => c.group === 'dosamula'
			},
			{
				id: 'vicikiccha',
				label: 'Wavering, unable to commit',
				pali: 'vicikicchā',
				hint: 'Doubt about the Buddha, the teaching, the training, or the practice. Stalled at a fork, not honest inquiry.',
				test: (c) => c.id === 'moha-doubt'
			},
			{
				id: 'uddhacca',
				label: 'Scattered, unable to settle',
				pali: 'uddhacca',
				hint: 'Agitation with no direction. Restlessness is in every unwholesome moment, so pick this only when nothing is being wanted or pushed away.',
				test: (c) => c.id === 'moha-restless'
			},
			{
				id: 'sobhana',
				label: 'Free of grasping and ill will',
				pali: 'alobha · adosa',
				hint: 'Giving, kindness, restraint, care. The tone can be glad or neutral.',
				test: (c) => c.group === 'mahakusala' || c.group === 'mahakiriya'
			}
		],
		settle: 'Look at the direction of the pull: toward the object, away from it, or neither. If neither, ask whether the mind was free or just confused.'
	},
	{
		id: 'step',
		prompt: 'Which part of the sensing?',
		help: 'Seeing, hearing, smelling, tasting, and touching each have the seven universal factors and nothing else. Receiving, investigating, and adverting add a few more. Recognizing, liking, and the story come in later moments.',
		applies: isSensing,
		options: [
			sense('eye', 'Seeing', 'cakkhu-viññāṇa'),
			sense('ear', 'Hearing', 'sota-viññāṇa'),
			sense('nose', 'Smelling', 'ghāna-viññāṇa'),
			sense('tongue', 'Tasting', 'jivhā-viññāṇa'),
			sense('body', 'Touch, bodily sensation', 'kāya-viññāṇa', 'The only one with bodily pain or bodily pleasure.'),
			sense('receiving', 'Receiving what was sensed', 'sampaṭicchana'),
			sense('investigating', 'Investigating it', 'santīraṇa'),
			sense('five-door', 'Turning toward a sense object', 'pañcadvārāvajjana', 'The adverting that opens a five-door process.'),
			sense('mind-door', 'Turning toward a mind object', 'manodvārāvajjana', 'Opens a mind-door process. At the five doors it also does the determining (votthapana), where the character of what follows is settled.')
		],
		settle: 'Which moment of the process you mean. Each step is a different citta.'
	},
	{
		id: 'object',
		prompt: 'Was the object desirable or undesirable?',
		help: 'This is the quality of the object, not whether you liked it. The sensing that meets it is the result of past kamma. Liking and disliking belong to later moments.',
		applies: (c) => isAhetuka(c) && c.jati === 'vipaka',
		options: [
			{
				id: 'desirable',
				label: 'Desirable',
				pali: 'kusala-vipāka',
				hint: 'Met by a result of past wholesome kamma.',
				test: (c) => c.group === 'ahetuka-kusala-vipaka'
			},
			{
				id: 'undesirable',
				label: 'Undesirable',
				pali: 'akusala-vipāka',
				hint: 'Met by a result of past unwholesome kamma.',
				test: (c) => c.group === 'ahetuka-akusala-vipaka'
			}
		],
		settle: 'The quality of the object itself. The sheets give no test you can run from the inside.'
	},
	{
		id: 'intensity',
		prompt: 'How desirable?',
		help: 'Only investigating splits here, and only on the desirable side.',
		askIf: (a) => a.step === 'investigating',
		applies: (c) => c.id.startsWith('kv-investigating'),
		options: [
			{ id: 'intense', label: 'Intensely desirable', hint: 'Investigated with joy.', test: (c) => c.feeling === 'somanassa' },
			{ id: 'merely', label: 'Merely desirable', hint: 'Investigated with neutral feeling.', test: (c) => c.feeling === 'upekkha' }
		],
		settle: 'How strongly desirable the object was.'
	},
	{
		id: 'attainment',
		prompt: 'Which attainment?',
		help: 'The jhānas differ by which factors remain. The immaterial attainments all have the fifth jhāna’s structure and differ only in object.',
		applies: isAbsorption,
		options: [
			{ id: 'j1', label: 'First jhāna', hint: 'Vitakka, vicāra, pīti, sukha, ekaggatā.', test: (c) => c.label === 'jhāna 1' },
			{ id: 'j2', label: 'Second jhāna', hint: 'Vicāra, pīti, sukha, ekaggatā.', test: (c) => c.label === 'jhāna 2' },
			{ id: 'j3', label: 'Third jhāna', hint: 'Pīti, sukha, ekaggatā.', test: (c) => c.label === 'jhāna 3' },
			{ id: 'j4', label: 'Fourth jhāna', hint: 'Sukha, ekaggatā.', test: (c) => c.label === 'jhāna 4' },
			{ id: 'j5', label: 'Fifth jhāna', hint: 'Upekkhā, ekaggatā.', test: (c) => c.label === 'jhāna 5' },
			{ id: 'space', label: 'Infinite space', pali: 'ākāsānañcāyatana', test: (c) => c.label === 'infinite space' },
			{ id: 'consciousness', label: 'Infinite consciousness', pali: 'viññāṇañcāyatana', test: (c) => c.label === 'infinite consciousness' },
			{ id: 'nothingness', label: 'Nothingness', pali: 'ākiñcaññāyatana', test: (c) => c.label === 'nothingness' },
			{
				id: 'neither',
				label: 'Neither perception nor non-perception',
				pali: 'nevasaññānāsaññāyatana',
				test: (c) => c.label === 'neither perception nor non-perception'
			}
		],
		settle: 'Which jhāna factors remained, or, in the immaterial attainments, what the object was.'
	},
	{
		id: 'magga',
		prompt: 'Path or fruition?',
		applies: (c) => c.plane === 'lokuttara',
		options: [
			{ id: 'path', label: 'Path', pali: 'magga', hint: 'The breakthrough. It arises once ever for each stage and eradicates fetters (once-returning only weakens them).', test: (c) => c.group === 'magga' },
			{ id: 'fruit', label: 'Fruition', pali: 'phala', hint: 'Its result, in the very next moment. It can be re-entered as an abiding.', test: (c) => c.group === 'phala' }
		],
		settle: 'Whether it was the breakthrough itself or the fruition that follows it.'
	},
	{
		id: 'stage',
		prompt: 'Which stage?',
		applies: (c) => c.plane === 'lokuttara',
		options: [
			{ id: 'sotapatti', label: 'Stream-entry', pali: 'sotāpatti', test: (c) => c.label === 'stream-entry' },
			{ id: 'sakadagami', label: 'Once-returning', pali: 'sakadāgāmi', test: (c) => c.label === 'once-return' },
			{ id: 'anagami', label: 'Non-returning', pali: 'anāgāmi', test: (c) => c.label === 'non-return' },
			{ id: 'arahatta', label: 'Arahantship', pali: 'arahatta', test: (c) => c.label === 'arahantship' }
		],
		settle: 'Which of the four stages.'
	},
	{
		id: 'feeling',
		prompt: 'What was the feeling tone?',
		help: 'Feeling of the moment itself, not of the situation.',
		applies: isReaction,
		options: [
			{ id: 'somanassa', label: 'Joy, a glad tone', pali: 'somanassa', test: (c) => c.feeling === 'somanassa' },
			{ id: 'upekkha', label: 'Neutral, neither glad nor pained', pali: 'upekkhā', test: (c) => c.feeling === 'upekkha' },
			{ id: 'domanassa', label: 'Displeasure, an unpleasant tone', pali: 'domanassa', hint: 'Only hatred-rooted moments have it.', test: (c) => c.feeling === 'domanassa' }
		],
		settle: 'Whether there was gladness in the moment, or a flat tone.'
	},
	{
		id: 'view',
		prompt: 'Did a conviction make the wanting seem right?',
		help: 'Wrong view is a justifying conviction. Greed is in all eight greed-rooted moments; the view is in four.',
		askIf: (a) => a.root === 'lobha',
		applies: (c) => c.group === 'lobhamula',
		options: [
			{ id: 'with', label: 'Yes, a wrong view justified it', hint: 'Taking the object as a self, and settled on it.', pali: 'diṭṭhi-sampayutta', test: (c) => c.vk === 'with diṭṭhi' },
			{ id: 'without', label: 'No, just the wanting', pali: 'diṭṭhi-vippayutta', test: (c) => c.vk === 'without diṭṭhi' }
		],
		settle: 'Look for a belief doing the work of permission. Without one, it is greed without that justification.'
	},
	{
		id: 'knowledge',
		prompt: 'Was it informed by understanding?',
		help: 'Knowledge here is understanding of kamma or of the three characteristics. It is what makes a good act wise rather than only well-meant.',
		// An arahant's answer to "Whose moment?" leaves only the beautiful root, so the root question is skipped.
		askIf: (a) => a.root === 'sobhana' || a.who === 'arahant',
		applies: (c) => c.group === 'mahakusala' || c.group === 'mahakiriya',
		options: [
			{ id: 'with', label: 'Yes', pali: 'ñāṇa-sampayutta', hint: 'Seeing what the act leads to, or that what is happening is impermanent, unsatisfactory, not-self.', test: (c) => c.vk === 'with ñāṇa' },
			{ id: 'without', label: 'No, well-meant without it', pali: 'ñāṇa-vippayutta', test: (c) => c.vk === 'without ñāṇa' }
		],
		settle: 'Whether understanding of kamma or of the three characteristics was part of the moment.'
	},
	{
		id: 'prompting',
		prompt: 'Did it arise on its own, or was it induced?',
		help: 'Unprompted is the stronger, for wholesome and unwholesome alike.',
		applies: (c) => isReaction(c) && c.prompting !== null,
		options: [
			{ id: 'unprompted', label: 'On its own', pali: 'asaṅkhārika', hint: 'Spontaneous, of its own momentum.', test: (c) => c.prompting === 'unprompted' },
			{ id: 'prompted', label: 'Induced', pali: 'sasaṅkhārika', hint: 'Urged on, by yourself or by someone else.', test: (c) => c.prompting === 'prompted' }
		],
		settle: 'Whether you or someone else had to push for it, or it came by itself.'
	}
];

export type Answers = Record<string, string>;

const passes = (q: Question, c: CittaRow, optionId: string) => {
	if (optionId === UNSURE || !q.applies(c)) return true;
	return q.options.find((o) => o.id === optionId)?.test(c) ?? false;
};

/** An option that the chosen kind of moment allows but an earlier answer rules out. */
export type RuledOut = { option: Option; by: Question; answer: string };

export type Step = { question: Question; options: Option[]; ruledOut: RuledOut[]; answer?: string };

/** Walk the questions in order. A question is asked only when two or more of its options remain possible. */
export function walk(answers: Answers): { steps: Step[]; pool: CittaRow[]; done: boolean } {
	let pool = reachable;
	const steps: Step[] = [];
	// The pool after each answer, so a ruled-out option can name the answer that removed it.
	const trail: { question: Question; answer: string; pool: CittaRow[] }[] = [];
	for (const question of questions) {
		// A follow-up left unasked keeps both of its answers among the candidates.
		if (question.askIf && !question.askIf(answers)) continue;
		const fits = (o: Option, rows: CittaRow[]) => rows.some((c) => question.applies(c) && o.test(c));
		const options = question.options.filter((o) => fits(o, pool));
		if (options.length < 2) continue;
		// The scope answer only chooses which questions apply; options outside it are not "ruled out".
		const ruledOut: RuledOut[] = [];
		const [scope, ...later] = trail;
		for (const option of question.options) {
			if (options.includes(option) || !scope || !fits(option, scope.pool)) continue;
			const cause = later.find((t) => !fits(option, t.pool));
			if (cause) ruledOut.push({ option, by: cause.question, answer: cause.answer });
		}
		const answer = answers[question.id];
		const valid = answer === UNSURE ? !!question.settle : options.some((o) => o.id === answer);
		if (!valid) {
			steps.push({ question, options, ruledOut });
			return { steps, pool, done: false };
		}
		steps.push({ question, options, ruledOut, answer });
		pool = pool.filter((c) => passes(question, c, answer));
		trail.push({ question, answer, pool });
	}
	return { steps, pool, done: true };
}
